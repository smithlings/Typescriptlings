Hints for this exercise, from far to near. Take one at a time.

## Read the call sites

Compare each comment with the true and false passed in the line under it.
Which call does not do what its comment says?

## Why it was easy to miss

formatPrice(cents, false, true) reads the same whichever way round the two
flags are. The compiler cannot help, since both are booleans.

## Name the choices

Make formatPrice take one object with a named field per choice. Each call
site then says which choice it makes, and the swapped one is plain to see.
