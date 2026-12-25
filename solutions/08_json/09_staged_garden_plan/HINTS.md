Hints for this exercise, from far to near. Take one at a time.

## Start small

For stage 1 a plan and its file look the same. One line each is enough, and nothing in the
later stages punishes you for it.

## What does JSON know?

Print `JSON.stringify({ at: new Date(0), notes: new Map([["a", "b"]]) })` and look at both fields.
02_dates showed the first one. From stage 2 on, a plan and its file no longer look the same, so
the file deserves a type of its own. `Object.fromEntries` and `Object.entries` go between a Map
and an object.

## Which field can be missing?

Let the type of the file say it: everything that an older file does not have is optional
there. In `Plan` it is not. Then the compiler shows you each place in `load` that has to decide something.

## Which version is it?

Look at the version before you read anything else. A file without one is old. And try `0.55 * 100` and
`0.29 * 100` before you write widths.
