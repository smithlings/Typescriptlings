Hints for this exercise, from far to near. Take one at a time.

## Two queues

Timers and promise callbacks wait in different queues. The engine empties
the microtask queue completely before it runs the next timer.

## What the await waits for

`await Promise.resolve()` waits for a promise that is already settled. It
gives up the turn for one microtask, not until the timer fires.

## Wait for the save itself

The function should await something that settles when the timer callback
has run. Make the save a promise that the callback resolves.
