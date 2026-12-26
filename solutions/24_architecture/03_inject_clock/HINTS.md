Hints for this exercise, from far to near. Take one at a time.

## The test cannot move time

The test passes a now option to the constructor, and the policy ignores
it: two methods ask Date.now() directly.

## The clock is an option

TrialOptions needs an optional now, a function returning milliseconds. The
constructor keeps it, with Date.now when none is given.

## Use the stored clock everywhere

Replace both Date.now() calls with the stored function. The default
argument in the destructuring of the constructor is the place for the
fallback.
