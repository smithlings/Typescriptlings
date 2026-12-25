Hints for this exercise, from far to near. Take one at a time.

## Three files, three faults

The compiler complains about server.ts, the tests find a Promise where they
want a port, and main.ts behaves as if nothing happened when it cannot
start. Take them one at a time.

## The import

Config is only a type, and this repo makes such imports say so (exercise 01).

## The value

config.ts exports the promise that readFile(...).then(...) returns. A
module can wait for it at the top level, so every importer gets the parsed
Config itself, and an import of it fails when loading fails.

## The failure

main.ts catches the error and drops it. Print the error itself to stderr with
`console.error`, not only a sentence of your own, and set `process.exitCode`. Simpler still is a
static import of server.ts at the top of main.ts and no try: when an import
fails, Node prints the error and exits 1.
