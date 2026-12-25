Hints for this exercise, from far to near. Take one at a time.

## Count the ways out of withLock

withLock can leave by returning the work's result or by the work
throwing. Check which of those two paths reaches lock.release().

## A throw skips the lines after it

When work() throws, the rest of the function does not run, so the lock is
never given back and the next caller finds it held.

## A block that runs on every exit

Run the work inside a try, and put the release in the block that runs
whether the try returned or threw: `try { ... } finally { ... }`. Do not catch the error: the caller
must still see it.
