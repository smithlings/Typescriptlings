Hints for this exercise, from far to near. Take one at a time.

## Who deletes the folder?

TempDir knows how to delete itself, in its async dispose method. Nothing in
exportOrders ever asks it to.

## A declaration can promise the cleanup

A value declared with `using` is disposed when its block ends, by return or
by throw. A value whose cleanup is async needs the async form of the
declaration.

## Change one keyword

The fix is in the line that creates scratch: declare it so it is disposed
asynchronously at the end of the function. Nothing else changes.
