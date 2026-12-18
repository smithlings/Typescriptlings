Hints for this exercise, from far to near. Take one at a time.

## Where does count live?

It is declared at the top of the module, once. Every limiter reads and
writes that one variable.

## Each call to makeLimiter needs its own

A variable declared inside makeLimiter is created fresh on every call, and
the returned function keeps access to it.

## Move the declaration

Declare count inside makeLimiter, before the return. The returned arrow
function does not change.
