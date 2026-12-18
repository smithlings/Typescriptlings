Hints for this exercise, from far to near. Take one at a time.

## Same object

cache.get() returns the very same array every time. Which of the three
callers does more than read it?

## Methods that change their receiver

Some array methods return a new array, and some rearrange the array they
are called on and return it. Look up which kind the pricing page uses.

## Fix one side, or both

The page can sort a copy, and the parameter types can say the list is not
theirs to change. A cache that hands out read-only values makes the
compiler catch the next caller who tries.
