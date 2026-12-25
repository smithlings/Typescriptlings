Hints for this exercise, from far to near. Take one at a time.

## The build starts with a typo in its flags

--concurrency 8x runs with a concurrency of 8. Find the line that turns
the flag's text into a number.

## How much of the text was read?

The function used there reads digits from the start and stops without an error at
the first one it cannot read, so "8x" and "2.5" both look fine to it.

## Read the whole string, then check it

Convert with a function that fails on any trailing junk, treat an empty or
blank value as missing, and check for a whole number of 1 or more.
