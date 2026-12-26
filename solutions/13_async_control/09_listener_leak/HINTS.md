Hints for this exercise, from far to near. Take one at a time.

## Count them

A promise settles once, and whatever comes later is ignored. That is why the
page looks right. The listener does not know about it: it stays, and it is
called for each further bid. The tests print how many are left.

## Two things hold a listener

The emitter has one and the signal has one. There are also two ways to end:
the bid comes, or the visitor leaves. On both ways, both have to go. `once`
does not do it: the first bid may be for another lot, and a signal may never
abort.

## One place that cleans up

Give the two functions a name, so that they can be taken off again, and write
one function that takes off both: `off` for the emitter, `removeEventListener` for
the signal. Then think of a signal that has aborted already: it does not call a
listener that is added now, and `signal.aborted` tells you.

## Let the platform do it

`on` from `node:events` makes an async iterator of an event and takes a signal.
Leaving a `for await` loop over it removes its listeners.
