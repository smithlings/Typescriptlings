// Sound: another folder with its start in src/, amounts as exact fractions, always rounded up, and lines that are sorted
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { add, type Fraction, fraction, roundUp, times } from "./fraction.ts";

type Item = { readonly key: string; readonly amount: Fraction | null };
type Card = { readonly title: string; readonly serves: bigint; readonly items: readonly Item[]; readonly rest: string };

class Refusal extends Error {}

const INGREDIENT = /^(?:(?<whole>\d+)(?:\.(?<part>\d{1,2}))? )?(?:(?<unit>kg|g|ml|l) )?(?<name>\S.*)$/;

function read(name: string): Card {
	if (/[\\/]/.test(name) || !existsSync(`recipes/${name}.txt`)) throw new Refusal(`no such recipe: ${name}`);
	const text = readFileSync(`recipes/${name}.txt`, "utf8").replaceAll("\r\n", "\n");
	const lines = text.split("\n");
	const stop = (n: number): Refusal => new Refusal(`recipes/${name}.txt:${n}: cannot read ${JSON.stringify(lines[n - 1] ?? "")}`);
	const [title = "", serves = "", gap, ...body] = lines;
	const people = /^serves ([1-9]\d?|100)$/.exec(serves)?.[1];
	if (title === "") throw stop(1);
	if (people === undefined) throw stop(2);
	if (gap !== "") throw stop(3);
	const end = body.includes("") ? body.indexOf("") : body.length;
	if (end === 0) throw stop(4);
	const items = body.slice(0, end).map((line, i) => item(line) ?? raise(stop(i + 4)));
	return { title, serves: BigInt(people), items, rest: body.slice(end).join("\n") };
}

function raise(err: Error): never {
	throw err;
}

function item(line: string): Item | undefined {
	if (/^\p{Letter}/u.test(line)) return { key: line, amount: null };
	const { whole, part = "", unit = "", name } = INGREDIENT.exec(line)?.groups ?? {};
	if (whole === undefined) return undefined;
	const hundredths = BigInt(whole + part.padEnd(2, "0"));
	if (hundredths < 1n || hundredths > 1_000_000n) return undefined;
	const big = unit === "kg" || unit === "l";
	const small = { kg: "g ", g: "g ", l: "ml ", ml: "ml " }[unit] ?? "";
	return { key: small + name, amount: fraction(hundredths * (big ? 1000n : 1n), 100n) };
}

const print = ({ key, amount }: Item): string => (amount === null ? key : `${roundUp(amount)} ${key}`);

function scaled(card: Card, people: string): Item[] {
	if (!/^([1-9]\d?|100)$/.test(people)) throw new Refusal(`not a number of people from 1 to 100: ${people}`);
	const factor = fraction(BigInt(people), card.serves);
	return card.items.map(({ key, amount }) => ({ key, amount: amount && times(amount, factor) }));
}

const commands: Record<string, (args: string[]) => string> = {
	list() {
		const files = readdirSync("recipes").filter((f) => f.endsWith(".txt"));
		return files.map((f) => `${read(f.slice(0, -4)).title} (${f.slice(0, -4)})`).join("\n");
	},
	show([name = "", people = ""]) {
		const card = read(name);
		return `${card.title}\n\n${scaled(card, people).map(print).join("\n")}\n${card.rest}`;
	},
	shop(wishes) {
		const all = wishes.flatMap((wish) => {
			const at = wish.lastIndexOf(":");
			return scaled(read(wish.slice(0, Math.max(at, 0))), wish.slice(at + 1));
		});
		const groups = Map.groupBy(all, (i) => `${i.key}/${i.amount === null}`);
		const sums = [...groups.values()].map((items) =>
			items.reduce((a, b) => ({ key: a.key, amount: a.amount && b.amount && add(a.amount, b.amount) })),
		);
		return sums
			.sort((a, b) => a.key.localeCompare(b.key))
			.map(print)
			.join("\n");
	},
};
const counts: Record<string, (n: number) => boolean> = { list: (n) => n === 0, show: (n) => n === 2, shop: (n) => n > 0 };

const [command = "", ...args] = process.argv.slice(2);
try {
	if (!Object.hasOwn(commands, command) || !counts[command]!(args.length))
		throw new Refusal("use: list, show NAME PEOPLE, shop NAME:PEOPLE ...");
	const text = commands[command]!(args);
	if (text !== "") console.log(text);
} catch (err) {
	console.error(String(err));
	process.exit(2);
}
