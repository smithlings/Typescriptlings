// I AM NOT DONE

// Deep relative imports ("../../../lib/money.ts") break whenever a file
// moves. Many projects fix that with an alias in tsconfig "paths", such as
// "@/lib/money.ts". But Node does not read tsconfig: the type checker is
// happy and the program crashes at startup.
//
// package.json "imports" is the alias both understand. Its keys start with #:
//
//	"imports": { "#lib/*": "./lib/*" }
//	import { parseMoney } from "#lib/money.ts";
//
// The package.json next to this file already maps #lib/*.
//
// TODO:
//  1. Import formatMoney through the #lib alias.
import { formatMoney } from "@/lib/money.ts";

export function summary(items: readonly { name: string; cents: number }[]): string {
	const total = items.reduce((sum, item) => sum + item.cents, 0);
	return `${items.length} items, ${formatMoney(total)}`;
}
