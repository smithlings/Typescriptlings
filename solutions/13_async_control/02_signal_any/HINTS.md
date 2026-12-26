Hints for this exercise, from far to near. Take one at a time.

## Which signal reaches fetch?

getJson receives two signals and hands fetch only the timeout. The
caller's signal is thrown away with void.

## fetch takes one signal

You cannot pass two, so you need a single signal that aborts as soon as
either of the two does, and carries that one's reason.

## AbortSignal can combine signals

AbortSignal has a static method, next to timeout, that takes a list of
signals and returns one that follows all of them: `AbortSignal.any([a, b])`. Pass that to fetch.
