Hints for this exercise, from far to near. Take one at a time.

## Ask the checker for numbers

`tsc --extendedDiagnostics` prints, after the check, how many types and
instantiations it made and how long each phase took. An instantiation is a
generic type filled in once, such as `Set<string>`. Run it on this folder's
tsconfig.json with `-p` and note the numbers.

## Remove one thing at a time

Comment out one exported type (and whatever uses it), run the check again,
and compare the instantiation count. A type that is merely declared is
still checked, so removing its uses alone may change nothing.

## Recursion over a union

A type that calls itself once per member of a 200-member union, and does
work proportional to the union at each step, costs far more than a mapped
type, `{ [E in EventName]: ... }`, that visits each member once.
`tsc --generateTrace <dir>` shows the
same thing as a timeline you can open in a browser's trace viewer.
