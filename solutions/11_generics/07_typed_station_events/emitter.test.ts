import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import { Emitter } from "./emitter.ts";

const head = `import { Emitter } from "./emitter.ts";
type Station = {
	delayed: { train: string; minutes: number };
	platform: { train: string; platform: string };
	cancelled: { train: string };
};
const board = new Emitter<Station>();
`;

test("each listener hears its own event, in order", () => {
	const board = new Emitter<{ delayed: { minutes: number }; cancelled: { train: string } }>();
	const heard: unknown[] = [];
	board.on("delayed", (payload) => heard.push(["first", payload]));
	board.on("delayed", (payload) => heard.push(["second", payload]));
	board.on("cancelled", (payload) => heard.push(["third", payload]));
	board.emit("delayed", { minutes: 5 });
	assert.deepEqual(heard, [
		["first", { minutes: 5 }],
		["second", { minutes: 5 }],
	]);
	board.emit("cancelled", { train: "RE 5" });
	assert.deepEqual(heard[2], ["third", { train: "RE 5" }]);
});

test("a listener gets the payload of its own event", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}board.on("delayed", (event) => event.minutes.toFixed(0));` },
		{ accepts: `${head}board.on("platform", (event) => event.platform.trim());` },
		{ refuses: `${head}board.on("platform", (event) => event.minutes);`, at: "event.minutes", says: ["minutes"] },
	]));

test("a payload has to belong to its event", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}board.emit("delayed", { train: "RE 5", minutes: 5 });` },
		{ refuses: `${head}board.emit("delayed", { train: "RE 5" });`, at: 'board.emit("delayed"' },
		{ refuses: `${head}board.emit("cancelled", { train: 5 });`, at: 'board.emit("cancelled"' },
		{ refuses: `${head}board.emit("delayed");`, at: 'board.emit("delayed")', why: "The display reads the minutes from the payload." },
		{ refuses: `${head}board.emit("canceled", { train: "RE 5" });`, at: 'board.emit("canceled"' },
	]));

test("a name from the config file does not go with just any payload", () =>
	assertCallers(import.meta.dirname, [
		{
			refuses: `${head}export function announce(name: keyof Station): void {\n\tboard.emit(name, { train: "RE 5" });\n}`,
			at: "board.emit(name",
			why: 'The name can be "delayed", and then the minutes are missing.',
		},
		{
			accepts: `${head}export function announce(name: keyof Station): void {\n\tif (name === "cancelled") board.emit(name, { train: "RE 5" });\n}`,
		},
	]));

test("it works for other events too", () => {
	const lift = 'import { Emitter } from "./emitter.ts";\nconst lift = new Emitter<{ stopped: number; alarm: string }>();\n';
	return assertCallers(import.meta.dirname, [
		{ accepts: `${lift}lift.on("stopped", (floor) => floor.toFixed(0));\nlift.emit("alarm", "smoke");` },
		{ refuses: `${lift}lift.emit("alarm", 3);`, at: "lift.emit" },
		{ refuses: `${lift}export const ring = (name: "stopped" | "alarm") => lift.emit(name, 3);`, at: "lift.emit(name, 3)" },
	]);
});
