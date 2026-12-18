Hints for this exercise, from far to near. Take one at a time.

## Compare the spellings

Read isClosed next to the constants above it. One comparison uses a
constant and the other a literal string. Are they the same word?

## Why it compiled

status is typed string, so comparing it with any string at all is fine as
far as the compiler knows.

## Put the values in the type

Declare a type that lists the four statuses as string literals and use it
for the status field. The constants are then not needed, and the misspelled
comparison becomes a type error that points at itself.
