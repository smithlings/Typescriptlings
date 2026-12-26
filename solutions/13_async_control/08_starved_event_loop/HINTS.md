Hints for this exercise, from far to near. Take one at a time.

## The comment in the loop

It says that the gates have a turn there. The failing test counts the turns
they really get. What exactly does that await wait for?

## Two queues

A promise that is already fulfilled continues in the microtask queue, and
node empties that queue before it looks at timers, sockets or anything else.
So the loop hands over to itself. It has to wait for something that comes
round only after the event loop has gone on.

## What to wait for

`node:timers/promises` has promises for timers and for the end of a turn. One
of them, `setImmediate`, has no minimum delay, which matters when you wait a few thousand times.

Many services pause by the time that has passed, not by a count. A job of
several seconds may belong in a worker thread.

## What changes when others really run

Until now nothing could happen between two entries. Now the list can grow
while you walk through it, and the end of the loop moves away. Decide at the
start which entries belong to this report.
