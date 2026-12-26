Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

The file does not type-check. The error points at err.message and says
what type err has. That type is the whole lesson here.

## Anything can be thrown

The second test throws a plain string. A string has no message, so the
code has to find out what it caught before it reads a property of it.

## Two cases, two descriptions

Check whether err is a real error first. If it is, use its message; if it
is not, turn the value itself into text.
