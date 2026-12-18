Hints for this exercise, from far to near. Take one at a time.

## Read the counterexample first

Run the tests and find the line "Counterexample:" in the property test's
failure. That object is already as small as fast-check could make it.

## Which characters

The shrunk case is one or two characters. Which characters does the
format itself use to mean something, and what happens to them inside a
key or a value?

## Escape both ways

Every character that means something in a query string must be escaped
on the way out and unescaped on the way back. The platform already ships
a class that reads and writes query strings this way.
