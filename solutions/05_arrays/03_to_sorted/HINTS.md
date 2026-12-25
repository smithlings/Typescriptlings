Hints for this exercise, from far to near. Take one at a time.

## Whose array is it?

For each function, find the method that changes an array in place, and look
at what stands before the dot: the parameter, or something made in this very
function. map returns a new array.

## Let the compiler look

Make each parameter `readonly Order[]`. The compiler then refuses every
method that would change the caller's array, and accepts the rest.

## Sorting

ES2023 has a sorting method that returns a new array and takes the same
comparator.

## Leaving one out

findIndex gives -1 when no order has the id, and splice takes -1 to mean the
last one. You do not need a position at all: keep every order whose id is
another one. (filter returns a new array.)
