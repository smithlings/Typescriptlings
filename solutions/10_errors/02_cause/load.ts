// An error that reaches the top with only "ENOENT: no such file" does not say
// which of fifty files was missing, or why it was being read. The error
// thrown below says even less: the path and the original error are gone.
//
//	} catch (err) {
//		if (Error.isError(err) && err.cause instanceof RateLimitedError) retry();
//	}
//
// An error can carry the error that led to it as its cause. The cause keeps its type and stack, so code above can still check it, and
// Node prints the whole chain. Leave out "failed to" and "error:", which every
// layer would repeat.
//
// Done when: `loadTemplate` on a missing file throws an Error whose message is
// "load template <path>" and whose cause is the original ENOENT error.
import { readFileSync } from "node:fs";

export function loadTemplate(path: string): string {
	try {
		return readFileSync(path, "utf8");
	} catch (err) {
		throw new Error(`load template ${path}`, { cause: err });
	}
}
