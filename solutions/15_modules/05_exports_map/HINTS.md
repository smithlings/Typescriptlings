Hints for this exercise, from far to near. Take one at a time.

## What does the package allow?

Read "exports" in package.json. It lists every path other code may
import from @acme/slugs.

## internal/ is not on the list

A path not listed in "exports" is refused, even from inside the package.
The package's main entry point, ".", re-exports what you need.

## Import the package itself

Import normalize from the bare package name, which "." maps to index.ts.
