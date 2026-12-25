import { setImmediate } from "node:timers/promises";
import { setPrices } from "./code.ts";

const queue = [];
let running = 0;
const slots = {
	run: async (work) => {
		if (running >= 10) await new Promise((resolve) => queue.push(resolve));
		else running++;
		try {
			return await work();
		} finally {
			const next = queue.shift();
			if (next === undefined) running--;
			else next();
		}
	},
};
let started = 0;
process.on("exit", () => console.log(started));
const parts = Array.from({ length: 20_000 }, (_, i) => ({ id: `p${i}`, cents: 5 }));
await setPrices(parts, slots, async (part) => {
	started++;
	await setImmediate();
	if (part.id === "p5") throw new Error("refused");
});
