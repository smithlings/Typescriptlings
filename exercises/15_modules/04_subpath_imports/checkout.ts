// I AM NOT DONE

// Deep relative imports ("../../../lib/money.ts") break whenever a file
// moves. A tsconfig "paths" alias such as "@/lib/money.ts" looks like the
// cure, but Node does not read tsconfig: the type checker is happy and the
// program crashes at startup. package.json "imports" is an alias that Node
// and the compiler both read. Its keys start with #:
//
//	"imports": { "#utils/*": "./src/utils/*" }
//
// The package.json next to this file already has an entry.
//
// Done when: checkout.ts loads under Node and `summary` counts the items and
// formats the total.
import { formatMoney } from "@/lib/money.ts";

export function summary(items: readonly { name: string; cents: number }[]): string {
	const total = items.reduce((sum, item) => sum + item.cents, 0);
	return `${items.length} items, ${formatMoney(total)}`;
}
