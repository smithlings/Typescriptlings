// An error that reaches the top with only "ENOENT: no such file" does not say
// which of fifty files was missing, or why it was being read. Add what this
// function was doing as the error goes up, and keep the original as the
// cause:
//
//	throw new Error(`read template ${name}`, { cause: err });
//
// The cause keeps its type and stack, so code above can still check it, and
// Node prints the whole chain. Leave out "failed to" and "error:", which every
// layer would repeat.
//
// TODO:
//  1. Wrap the read error with the path and keep it as the cause.
import { readFileSync } from "node:fs";

export function loadTemplate(path: string): string {
	try {
		return readFileSync(path, "utf8");
	} catch (err) {
		throw new Error(`load template ${path}`, { cause: err });
	}
}
