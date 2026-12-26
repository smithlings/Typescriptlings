Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

Same in the test compares two types. Where they differ, the error shows the
one it got and the one it wants: both functions return unknown. The runtime
values are fine, except for one.

## The output depends on the input

What first returns has the type of whatever the list holds. The signature
has to be able to say "the same type as the elements". Give it a type
parameter, use it for the elements and again in the return type.

## Two inputs, two types

With a single type parameter for the elements and the fallback, a list of
numbers and a text have to agree on one type, and they do not. Name both, and
say in the return type that the caller gets one or the other.

## An element that looks like nothing

0, null and undefined can all be elements. So the value of items[0] cannot
tell you whether the list is empty, whichever operator you use on it. Ask the
list. The compiler does not connect a length check with items[0], but a loop
that returns in its first round needs no index and no cast.
