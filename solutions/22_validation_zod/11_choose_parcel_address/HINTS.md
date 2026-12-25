Hints for this exercise, from far to near. Take one at a time.

## Count the places that ask

How many places in your program want to know which form a call had? Each of them has to be found
again when the next form comes.

## Two schemas, one result

`z.union` takes the first schema that fits. What comes out of a schema need not look like what
went in: `.transform` makes something else of it, and `.pipe` checks the result with a second
schema.

## The old address

An address without a comma has no city. See what `lastIndexOf` gives then, and what `slice`
makes of it. If the result is checked after it was taken apart, an empty street and an empty
city need no code of their own.
