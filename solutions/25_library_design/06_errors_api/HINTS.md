Hints for this exercise, from far to near. Take one at a time.

## What a caller can do with the error

Today a caller who wants to show "your card was declined" has to look for
words in `err.message`. The test wants to catch it with `instanceof` and
read a field instead.

## The shape of the error

An exported class that extends Error, with `name` set, and a field for the
gateway's code. `Error`'s constructor takes `{ cause }` as its second
argument, so the subclass can pass that on.

## Only the declines

The gateway answers 402 for a refused card. Everything else should reach
the caller as the very same object.
