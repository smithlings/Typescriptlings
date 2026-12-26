Hints for this exercise, from far to near. Take one at a time.

## Two tests fail

One for order ("10" before "2"), one for the caller's array changing.

## The cast hides a mutation

(ids as string[]) silences the readonly check so sort can reorder the
caller's array. Drop the cast and use the copying sort from 03.

## Compare as numbers

Give the sort a comparator that converts both ids with Number and subtracts,
as in 02.
