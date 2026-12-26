Hints for this exercise, from far to near. Take one at a time.

## One bad file is enough

With a newest file in order, all is well. With half a file, the shop gets an error about
JSON, and not the one that `currentRates` makes at its end.

## How often does the loop turn?

Put a `console.log` into the `catch` and one behind the loop, and run the test with the damaged file.
What does it tell you about the first turn?

## When is the file read, and where is the code by then?

`readRates` gives a promise at once and fails later. Ask what the `return` hands to the caller, and whether
the `try` is still open when the failure comes.
