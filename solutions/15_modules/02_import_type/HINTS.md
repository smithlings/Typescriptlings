Hints for this exercise, from far to near. Take one at a time.

## Read the compiler's error

It names the imports in invoice.ts it is unhappy with, and the option
that makes it unhappy.

## Which names exist at runtime?

currency.ts exports two types and one function. Only the function exists
once the types are stripped.

## Mark the types

Keep one import line, and mark each name that is only a type with the
type keyword in front of it, so Node drops it and keeps the function.
