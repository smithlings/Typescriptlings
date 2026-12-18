Hints for this exercise, from far to near. Take one at a time.

## Read the errors as a list of broken callers

Each type error in the test is a caller from version 1 that no longer
compiles. There are two kinds: a call with too few arguments, and an option
the new version no longer knows.

## A parameter callers may leave out

A parameter with a default value is optional to the caller, and the
function body still sees a value.

## Keep the old name working

Put the old option back in the interface next to the new one, with a
`@deprecated` tag in its doc comment so editors strike it through. Then
read whichever of the two the caller gave.
