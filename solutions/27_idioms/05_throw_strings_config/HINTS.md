Hints for this exercise, from far to near. Take one at a time.

## What reaches the catch

read() adds the variable name, but only to errors that pass the instanceof
Error check. Look at what parsePort and required throw.

## Strings are not errors

A thrown string fails instanceof Error, so it is rethrown untouched, with
no variable name, no stack and no message property.

## Throw what the catch expects

Throw Error objects, or the subclass that fits (RangeError for a value out
of range). The catch block can stay as it is.
