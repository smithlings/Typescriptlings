// I AM NOT DONE

// A package's "exports" in package.json lists the paths other code may
// import. Everything else is private: importing it fails with
// ERR_PACKAGE_PATH_NOT_EXPORTED, and the type checker refuses it too.
//
//	"exports": { ".": "./index.ts", "./testing": "./testing.ts" }
//
// That is how a library keeps the freedom to move its internals. As a
// consumer, import only what the package exports. A deep import into
// someone's internals is the import that breaks on their next patch
// release.
//
// The package.json here makes this folder the package @acme/slugs. Code
// inside a package can import it by its own name.
//
// TODO:
//  1. Import normalize from the package's public entry point instead of its
//     internals.
import { normalize } from "@acme/slugs/internal/normalize.ts";

export function tagFor(label: string): string {
	return `#${normalize(label)}`;
}
