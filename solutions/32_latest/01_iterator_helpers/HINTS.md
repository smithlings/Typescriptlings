Hints for this exercise, from far to near. Take one at a time.

## Where the reading happens

The test counts how many events the generator hands out. Find the first
expression in `firstFlagged` that asks for every event.

## Lazy versus eager

Array methods work on a finished array, so the spread reads the whole
source first. Iterators now have their own filter, map and take, which
pull one value at a time.

## Close to the fix

Wrap the iterable so it has the helpers, chain the same three steps on it,
and turn the result into an array only at the end.
