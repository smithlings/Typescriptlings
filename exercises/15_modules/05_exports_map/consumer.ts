// I AM NOT DONE

// A package's "exports" in package.json lists the paths other code may
// import. Everything else is private: importing it fails with
// ERR_PACKAGE_PATH_NOT_EXPORTED, and the type checker refuses it too. That
// is how a library keeps the freedom to move its internals, and why a deep
// import into them breaks on the library's next patch release.
//
//	"exports": { ".": "./index.ts", "./testing": "./testing.ts" }
//	import { fakeClock } from "@acme/time/testing";
//
// The package.json here makes this folder the package @acme/slugs, and code
// inside a package can import it by its own name.
//
// Done when: consumer.ts loads under Node and `tagFor` turns a label into a
// tag.
import { normalize } from "@acme/slugs/internal/normalize.ts";

export function tagFor(label: string): string {
	return `#${normalize(label)}`;
}
