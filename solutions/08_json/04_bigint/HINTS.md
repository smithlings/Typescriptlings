Hints for this exercise, from far to near. Take one at a time.

## Read the TypeError

JSON.stringify does not know how to write a bigint, and refuses rather
than lose precision.

## Convert on the way out

JSON.stringify takes a second argument: a function called for each key and
value, whose return value is written instead:
`JSON.stringify(entry, (key, value) => ...)`.

## Only bigints change

In that function, turn a bigint (`typeof value === "bigint"`) into its decimal
string with `String(value)`, and return every other value as it is.
