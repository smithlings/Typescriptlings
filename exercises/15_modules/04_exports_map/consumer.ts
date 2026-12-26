// I AM NOT DONE

// A package's "exports" in package.json lists the paths other code may
// import. Everything else is private: importing it fails with
// ERR_PACKAGE_PATH_NOT_EXPORTED, and the type checker refuses it too. That
// is how a library keeps the freedom to move its internals.
//
//	"exports": { ".": "./main.ts", "./clock": "./src/clock.ts" }
//	import { fakeClock } from "@acme/time/clock";
//
// The package.json here makes this folder the package @acme/slugs, and code
// inside a package can import it by its own name. Somebody opened up every
// file with a wildcard to get consumer.ts to work.
//
// Done when: another package can import only two paths of this one:
//  - `normalize` from @acme/slugs, and `examples` from @acme/slugs/testing.
//  - consumer.ts uses those two, so it works in another package as well.
//  - `tagFor` still turns a label into a tag, and `exampleTags` holds the tags
//    of the examples. The files stay where they are.
import { normalize } from "@acme/slugs/internal/normalize.ts";
import { examples } from "@acme/slugs/testing.ts";

export function tagFor(label: string): string {
	return `#${normalize(label)}`;
}

export const exampleTags = examples.map(tagFor);
