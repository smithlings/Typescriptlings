Hints for this exercise, from far to near. Take one at a time.

## One variable, many requests

Follow `current` while Ann's request waits for the shelf and Bob's arrives.
Who sets it, and who reads it afterwards? Setting it back at the end does not
help, because both requests are in the middle of their work.

## A value for each piece of work

Make one AsyncLocalStorage for the whole module. `run(id, work)` belongs where
the variable was set, and `getStore()` where it was read. Outside every `run`,
`getStore()` returns undefined.

## The labels are still wrong

A function sees the store of the code that calls it, however it was made. Who
calls a job in queue.ts? The loop does, and it was started by the request that
found the queue idle.

## Carry it along

`AsyncLocalStorage.bind(fn)` returns a function that runs with the stores of
the moment when `bind` was called. Choose the moment when the right request is
still at work.
