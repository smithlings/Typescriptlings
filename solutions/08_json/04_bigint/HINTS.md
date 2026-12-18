Hints for this exercise, from far to near. Take one at a time.

## Read the TypeError

JSON.stringify does not know how to write a bigint, and refuses rather
than lose precision.

## Convert on the way out

JSON.stringify takes a second argument: a function called for each key and
value, whose return value is written instead.

## Only bigints change

In that function, turn a bigint into its decimal string, and return every
other value as it is.
