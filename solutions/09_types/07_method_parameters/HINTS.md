Hints for this exercise, from far to near. Take one at a time.

## Let the compiler search

Every listener here has the type `Listener`, and two of them take less than
that type promises. The compiler could have said so. Compare how `notify` is
written in the interface with the two notations in the header.

## After that change

Two listeners no longer compile, and those are the two that send nonsense. A
cast would silence the message and keep the bug. `announce` hands every event
to every listener, so what should a listener do with one that is not for it?

## Why the one for circles is refused

A parameter works the other way round from a result. A function may ask for
less than it is given, such as only the `box`, and may not ask for more. The
compiler option `strictFunctionTypes`, part of `strict`, checks this, except
for members in method notation.
