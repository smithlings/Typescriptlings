Hints for this exercise, from far to near. Take one at a time.

## Read the type error

The fake in the test is an object with write. The error says it is not a
ConsoleSink, because it lacks a # field only real ConsoleSinks have.

## Depend on the interface

AuditLog only ever calls write. The Sink interface already describes
exactly that.

## Change the types, not the logic

The field and the constructor parameter are typed as the concrete class.
Type them as the interface instead.
