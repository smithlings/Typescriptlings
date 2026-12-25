Hints for this exercise, from far to near. Take one at a time.

## Count the ways out

There are three: the return at the end, the return for a berth without a gauge, and an error of a gauge. Put
a finger on `span.end()` and follow each of them. Which ones come past it?

## One place for all of them

JavaScript has a block that runs on every way out of a function, also after `return` and `throw`. If the end of the span
is in there, nobody can forget it on a new way. In an async function such a block runs after what was
awaited before it. A promise that you return without `await` is not waited for.

## What a failure looks like

A span does not notice an error by itself. The README of the pack has the two calls that report one, in "When the work
fails". They belong where only an error that leaves the function comes by. An error that the spare gauge has made good
never gets there. And the caller still needs the error.
