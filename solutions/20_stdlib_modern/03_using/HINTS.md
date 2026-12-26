Hints for this exercise, from far to near. Take one at a time.

## Walk through the failures

For each of the three awaits before the finally block, ask what is open at
that moment and who releases it if the line throws. Then compare the order in
the finally block with the first test.

## try and finally lose an error

If the block throws and the finally block throws too, the second error
replaces the first. `using` keeps both. So the cleanup has to go through
disposal, not through a finally block of your own.

## The lock is easy

It has [Symbol.asyncDispose], so declare it with `await using`. It is then
released from the next line on, whatever happens. Begin its name with `_`:
that tells the compiler that nobody is meant to read it.

## A session that only has close()

Give `await using` something that has the method it looks for: a small object
whose [Symbol.asyncDispose] calls session.close() (the key keeps its square
brackets inside the braces of the object), or an
AsyncDisposableStack with adopt or defer. Create it right after connecting.
