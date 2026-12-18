Hints for this exercise, from far to near. Take one at a time.

## Two errors, two chapters

The compiler complains about the import in server.ts, and the test finds
a Promise where it wants a port. Take them one at a time.

## The import

Config is only a type, and this repo makes such imports say so
(exercise 02). The package.json also offers #config as an alias for
config.ts (exercise 04).

## The value

config.ts exports the promise that readFile(...).then(...) returns. A
module can wait for it at the top level, so every importer gets the parsed
Config itself.
