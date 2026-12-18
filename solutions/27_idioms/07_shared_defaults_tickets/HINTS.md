Hints for this exercise, from far to near. Take one at a time.

## Open two tickets

The first ticket looks right. Open one with extra tags, then one without,
and print the second ticket's tags.

## What spread copies

{ ...DEFAULTS } makes a new object, but its tags field is the same array
as DEFAULTS.tags. push changes that one array, for every later call.

## Make it unchangeable, build new

Mark the defaults so the compiler refuses to change them, and build each
ticket's tags as a new array from the defaults and the extras.
