Hints for this exercise, from far to near. Take one at a time.

## Why does the compiler refuse the enum?

The error names erasableSyntaxOnly. An enum makes an object at runtime,
and Node only deletes types.

## Make the object yourself

A plain object with the four names and numbers, with the assertion from
09_types/05_as_const, keeps each value's literal number.

## Give the type the same name

Declare a type named LogLevel that is the union of the object's values,
using typeof and keyof. Then LogLevel.Warn and level: LogLevel both work,
and 25 is not a LogLevel.
