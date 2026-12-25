Hints for this exercise, from far to near. Take one at a time. There is one for the start, one for the port and the version, one for stage 2 and one for stage 3.

## Stage 1: before the server exists

Read all three settings first, collect what is wrong in a list, and print the whole list with
`console.error`. Then call `process.exit(1)`. `statSync` with `{ throwIfNoEntry: false }` tells you whether
there is a folder. `URL.parse` returns null for a text that is no address at all, and `protocol` on what
it returns is "http:" or "https:" for one that you can use here.

## Stage 1: the port and the version

The callback of `server.listen` runs when the port is known, and `server.address()` has it. When the port
is in use, the server emits "error". A path such as "package.json" starts in the folder where the
program was started. An import such as `import about from "./package.json" with { type: "json" }`
starts next to the file that holds it.

## Stage 2: who keeps the program?

`process.once("SIGTERM", ...)` is the place, and `server.close` the start. It calls back when the
last connection has ended, not the last order. A connection that was busy at the signal stays open
after its answer, for the next order. The header `connection: close` ends it, on every answer after
the signal, also on a 500. `server.listening` is false once the server is closing. For the limit,
take a `setTimeout`, and call `unref()` on what it returns, so that the limit alone does not keep
the program. Then you need no `process.exit(0)`, which would also cut off a receipt on its way: Node
ends with code 0 when nothing is left to do.

## Stage 3: who hears about a failure?

When a promise rejects and nobody catches it, Node ends the whole program, with every order in it.
`void` in front of a call changes nothing about that. So each piece of work that nobody awaits needs a
`catch` of its own that writes to stderr. There are two here: the receipt after the answer, and
`takeOrder` as a whole, whose loop throws when the customer hangs up. Saving can fail there too, and then
the customer still waits for an answer.
