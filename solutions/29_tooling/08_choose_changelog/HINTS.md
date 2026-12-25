Hints for this exercise, from far to near. Take one at a time.

## Which subjects fall through?

Run the tests and look at which commits are missing from the output. All
of them have something between the type and the colon.

## The pattern

The regex expects a word and then ": ". A scope in parentheses and a "!"
both sit in between, so the match fails and the commit is skipped.

## Optional parts

Allow an optional group for "(scope)" and an optional "!" before the
colon, and capture the "!" so you can tell breaking commits apart. A `?`
after a group makes it optional, and `(?:...)` is a group that is not
captured. `\(` and `\)` stand for parentheses in the text, and `[^)]*` for
everything up to the next `)`.
