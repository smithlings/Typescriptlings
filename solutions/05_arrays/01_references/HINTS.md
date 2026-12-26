Hints for this exercise, from far to near. Take one at a time.

## Who owns the array?

withTrack pushes onto the array it was given. The caller's variable points
at that same array.

## Build a new array

Make a new array holding the old tracks and then the new one, and return
that. `[...a, ...b]` is a new array with the elements of a and then those of b.

## Let the compiler help

Typing the parameter as readonly string[] makes push a compile error, so
the mistake cannot come back.
