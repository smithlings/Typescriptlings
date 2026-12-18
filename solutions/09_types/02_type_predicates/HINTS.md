Hints for this exercise, from far to near. Take one at a time.

## Read the type error

filter returned unknown[]. It only narrows when the callback tells the
compiler what a true result means.

## boolean says nothing

isSku checks for a string, but its declared return type is plain boolean,
so the compiler forgets the check at the call site.

## Change only the return type

Give isSku a return type that is a predicate on its parameter, naming
the type that a true result proves.
