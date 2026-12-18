Hints for this exercise, from far to near. Take one at a time.

## Two descriptions of one delivery

Compare the interface with the schema above it: one field has the wrong
type, and one is missing.

## zod hands you the type

zod has a type helper that takes the type of a schema and gives the type
of the data it produces. The header shows its sibling for the input side.

## Replace, do not repair

Delete the interface and declare a type alias named Delivery using that
helper on `typeof Delivery`.
