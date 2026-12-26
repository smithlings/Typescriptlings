// Plays a web page for the tests: it takes away what only Node has, then loads page.ts and calls it.
// A real browser has more rules. In Bun nothing is taken away, so there the test shows that the code runs in Bun.
import * as nodeModule from "node:module";
import type { Basket } from "./link.ts";
import type { Shop } from "./page.ts";

type Call = ["share", Basket, Shop] | ["show", string, Shop];

const { argv, stdout, versions } = process;
const calls: Call[] = JSON.parse(argv[2] ?? "[]");

if (versions.bun === undefined) {
	nodeModule.registerHooks({
		resolve(specifier, context, nextResolve) {
			if (nodeModule.isBuiltin(specifier)) throw new Error(`a browser has no module "${specifier}"`);
			return nextResolve(specifier, context);
		},
	});
	for (const name of ["process", "Buffer", "global", "setImmediate", "clearImmediate"]) Reflect.deleteProperty(globalThis, name);
}

const say = (answer: unknown): boolean => stdout.write(JSON.stringify(answer));
try {
	const page = await import("./page.ts");
	const results: string[] = [];
	for (const call of calls) {
		try {
			results.push(JSON.stringify(call[0] === "share" ? page.share(call[1], call[2]) : page.show(call[1], call[2])));
		} catch (error) {
			results.push(String(error));
		}
	}
	say({ results });
} catch (error) {
	say({ broken: String(error) });
}
