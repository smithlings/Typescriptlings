Hints for this exercise, from far to near. Take one at a time.

## Stage 1: two files

The worker needs a file of its own. Everything that computes goes there, and land.ts only starts the worker and
waits. What does the worker need to know, and what is the one thing that it sends back? The example at the
top of land.ts has a line for each side.

## Stage 1: from an event to a promise

12_promises/05 has the same task: one event means success and another one means failure. Here a third
thing can happen, the abort. You can write the listeners yourself. Or take `once` from `node:events`:
`const [value] = await once(emitter, "ready", { signal })` waits for one event, and rejects when the emitter
emits "error" or when the signal aborts.

## Stage 1: three ways out, one end

The answer, the error and the abort all leave the function, and on each of these ways the worker has to be gone
first. 10_errors/06 has the block that runs on every way out. `terminate()` returns a promise that
resolves when the worker has ended.

## Stage 2: move, then count

Next to `workerData`, the options of `Worker` take a `transferList`. It holds the memory that moves, which is
`heights.buffer` and not `heights` itself. In the types it may be a shared buffer, which cannot move, so
write `heights.buffer as ArrayBuffer`. Then look at each line that uses `heights` after that. What
is its length now?
