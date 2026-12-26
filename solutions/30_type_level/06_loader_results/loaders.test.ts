import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes, type Caller } from "../../../runner/types.ts";
import { loadPage } from "./loaders.ts";

const head = `import { loadPage, type PageData } from "./loaders.ts";
interface Team { name: string; score: number }
interface News { title: string }
const loaders = {
	team: async (id: string): Promise<Team> => ({ name: id, score: 3 }),
	visitors: () => 1204,
	coach: async (id: string): Promise<string | undefined> => (id === "7" ? "Noor" : undefined),
	news: { load: async (id: string): Promise<News[]> => [{ title: id }], fallback: null },
	weather: { load: (id: string) => id.length, fallback: "unknown" as const },
	fans: (id: string): number | Promise<number> => (id === "7" ? 12 : Promise.resolve(3)),
	table: { load: (id: string): number | Promise<number> => id.length, fallback: null },
	games: { load: async (id: string) => [id], fallback: Promise.resolve(null) },
};
const data = await loadPage(loaders, "7");
`;
const accepts = (code: string, why?: string): Caller => ({ accepts: head + code, ...(why && { why }) });
const refuses = (code: string, at: string, why?: string): Caller => ({ refuses: head + code, at, ...(why && { why }) });

test("the page gets what each loader gives", () =>
	assertCallers(import.meta.dirname, [
		accepts("export const score: number = data.team.score;"),
		accepts("export const visitors: number = data.visitors;"),
		accepts("export const fans: number = data.fans;", "This loader answers at once or with a promise. The page never gets the promise."),
		accepts("export const place: number | null = data.table;", "This one too, and it has a fallback."),
		refuses("export const points = data.team.points;", "data.team.points", "The field was renamed, and the page has to hear of it."),
		refuses("export const wrong: string = data.visitors;", "wrong", "This loader gives a number."),
		refuses("export const name = data.coach.length;", "data.coach.length", "This loader can give undefined."),
	]));

test("a part with a fallback can be the fallback", () =>
	assertCallers(import.meta.dirname, [
		accepts("export const titles = data.news?.map((news) => news.title);"),
		refuses("export const count = data.news.length;", "data.news.length", "When the news are down, this is null."),
		accepts("export const games: string[] | null = data.games;", "This fallback is a promise, and the page never gets a promise."),
		refuses("export const count = data.games.length;", "data.games.length", "When the games are down, this is null."),
		accepts('export const degrees: number | "unknown" = data.weather;'),
		refuses("export const degrees: number = data.weather;", "degrees", "When the weather is down, this is a text."),
	]));

test("a wrong name and a wrong loader do not compile", () =>
	assertCallers(import.meta.dirname, [
		refuses("export const typo = data.temas;", "data.temas"),
		refuses("await loadPage({ team: async (id: number) => id }, '7');", "team: async (id: number) => id"),
		refuses("await loadPage({ team: { load: async (id: string) => id } }, '7');", "team: { load"),
	]));

test("PageData gives the same type to a page in another file", () =>
	assertCallers(import.meta.dirname, [
		accepts("export const title = (page: PageData<typeof loaders>): string => page.team.name;\ntitle(data);"),
		refuses("export const title = (page: PageData<typeof loaders>): string => page.news;", "page.news"),
	]));

test("each part has the result of its loader", async () => {
	const data = await loadPage(
		{
			id: (id) => id,
			team: async (id) => ({ name: `Team ${id}` }),
			news: { load: async () => ["We won"], fallback: null },
			visitors: () => 0,
		},
		"7",
	);
	assert.deepEqual(data, { id: "7", team: { name: "Team 7" }, news: ["We won"], visitors: 0 });
});

test("a part that fails is its fallback, and the others are there", async () => {
	const fallback: string[] = [];
	const data = await loadPage(
		{
			team: async () => "Team 7",
			coach: { load: async () => undefined, fallback: "unknown" },
			late: { load: () => Promise.reject(new Error("down")), fallback },
			atOnce: {
				load: () => {
					throw new Error("down");
				},
				fallback: 0,
			},
			games: { load: () => Promise.reject(new Error("down")), fallback: Promise.resolve(["cup final"]) },
		},
		"7",
	);
	const wanted = { team: "Team 7", coach: undefined, late: [], atOnce: 0, games: ["cup final"] };
	assert.deepEqual(data, wanted, "the coach did load, and the answer was undefined");
});

test("all loaders start at once", async () => {
	const started: string[] = [];
	const gate = Promise.withResolvers<void>();
	const slow = (name: string) => async () => {
		started.push(name);
		await gate.promise;
	};
	const page = loadPage({ team: slow("team"), news: { load: slow("news"), fallback: null }, games: slow("games") }, "7");
	for (let i = 0; i < 20; i++) await Promise.resolve();
	const early = [...started];
	gate.resolve();
	await page;
	assert.deepEqual(early, ["team", "news", "games"], "none of them has answered yet, and these have started");
});

test("a plain loader that fails is the error of the page", async () => {
	const errors = [new Error("no such team"), new Error("no games")];
	const page = loadPage(
		{
			games: async () => {
				await Promise.resolve();
				throw errors[1];
			},
			team: () => {
				throw errors[0];
			},
		},
		"7",
	);
	await assert.rejects(page, (err) => errors.includes(err as Error));
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "every page believes what PageData says",
		allow: { cast: "loadPage" },
	}));
