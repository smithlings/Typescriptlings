Hints for this exercise, from far to near. Take one at a time.

## Read the three errors

"xml" is accepted as a Format, formats[format] may be undefined, and value
is still unknown after isRecord returned true.

## Two type ideas

The table's `as` cast widened its keys to string (03). isRecord returns
plain boolean, so its check does not narrow (02).

## Close to the fix

Check the table against its type without widening it, as in 03, and give
isRecord a predicate return type that names LogRecord, as in 02.
