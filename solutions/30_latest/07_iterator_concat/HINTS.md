Hints for this exercise, from far to near. Take one at a time.

## Where the reading happens

The test counts how many older notices the generator hands out. Find the
expression that reads every source to the end.

## Chaining without collecting

You want one iterator that yields from each source in turn and moves to
the next source only when the current one is empty, so `take` can stop
early.

## Close to the fix

Iterator has a static method, new in ES2026, that joins several iterables
that way. The helpers from 01 do the rest.
