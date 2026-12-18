Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

It says length does not exist on T. From the compiler's point of view T
could be a number or a boolean, which have no length.

## Promise only what the body uses

The body reads .length and nothing else. The tests pass strings and
arrays, so the type has to stay a parameter, but it can be limited to
types that have that one property.

## Limit T, keep T

Add a constraint to T saying it has a numeric length. Keep returning T,
so the caller still gets their own type back.
