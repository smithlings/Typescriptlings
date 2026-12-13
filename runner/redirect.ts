// Preloaded with --import when grading a learner's tests: every import of
// TYPESCRIPTLINGS_TARGET loads TYPESCRIPTLINGS_MUTANT instead.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";

const target = process.env.TYPESCRIPTLINGS_TARGET;
const mutant = process.env.TYPESCRIPTLINGS_MUTANT;

if (target !== undefined && mutant !== undefined) {
	const targetURL = pathToFileURL(target).href;
	const mutantURL = pathToFileURL(mutant).href;
	registerHooks({
		resolve(specifier, context, nextResolve) {
			const resolved = nextResolve(specifier, context);
			return resolved.url === targetURL ? { ...resolved, url: mutantURL } : resolved;
		},
	});
}
