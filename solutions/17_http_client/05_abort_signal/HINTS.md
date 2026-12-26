Hints for this exercise, from far to near. Take one at a time.

## Which signal does fetch get?

getText receives a signal from the caller. Follow it: does it reach
fetch?

## One signal, two reasons to stop

fetch takes one signal, and here there are two: the caller's and the
timeout. AbortSignal has a static method that makes one signal from
several, aborting when any of them does.

## Combine them

`AbortSignal.any` takes a list of signals. Give it the caller's signal and
AbortSignal.timeout(timeoutMs), and pass the result to fetch. Drop the void
line.
