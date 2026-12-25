Hints for this exercise, from far to near. Take one at a time.

## What is left when the program runs?

Print `toPublic(ada)`. Types are gone before the first line runs. Which line of `toPublic` takes
a field away?

## Read the names slowly

Hover over `PublicProfile` and count the fields. One of them should not be there. Then write a name
that makes no sense into the `Omit` and see who complains.

## Next year

A list of what is secret has to grow with every new secret. A list of what is
public does not. That goes for the type and for the object that you return.
