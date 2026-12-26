Hints for this exercise, from far to near. Take one at a time.

## Start from the counterexample

fast-check prints the input it shrank to. Call formatCents with it by hand
and read the string; then read the regular expression parseCents expects.

## Two digits, always

The cents part must always be two digits, even when it is 0 or 5. The
remainder operator gives a number, and a number has no leading zero. Make
it a string first; `padStart` then fills a string up to a length.

## The sign goes first, once

For a negative amount, both the division and the remainder are negative,
so the text has a minus in the wrong place. Format the absolute value and
put a single "-" before the dollar sign, as parseCents reads it.
