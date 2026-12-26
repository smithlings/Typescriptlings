Hints for this exercise, from far to near. Take one at a time.

## Whose array is it?

The test checks the config it passed in after the call. Ask which array
push changes, and who else is holding it.

## readonly is one level deep

`readonly allowedOrigins` stops the field being reassigned. The string[]
it points to is still a mutable array, so push compiles and changes it.
readonly string[] on the type would make the compiler refuse push too.

## Build, do not change

Return a new config object whose allowedOrigins is a new array holding the
old origins plus the new one. The input config should never be written.
