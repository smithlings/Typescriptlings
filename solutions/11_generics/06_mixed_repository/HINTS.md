Hints for this exercise, from far to near. Take one at a time.

## Which checks fail

The @ts-expect-error lines for where() are reported as unused: a wrong
field and a wrong value both compile. save and all already behave.

## The field and the value are linked

The value's type depends on which field was named: a status takes
"pending" or "paid", totalCents takes a number. Two plain parameters
cannot say that.

## The same pair as in 03_keyof

Give where a type parameter for the field, limited to the keys of T, and
type the value as the type stored under that field. The cast inside then
has no reason to stay.
