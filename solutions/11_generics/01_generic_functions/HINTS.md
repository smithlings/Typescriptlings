Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

The second test assigns the result to number | undefined, and the
compiler refuses: first returns unknown. The runtime value is fine.

## The output depends on the input

What first returns has the type of whatever the list holds. The signature
has to be able to say "the same type as the elements".

## Name the element type

Give first a type parameter, use it for the elements of the input list,
and use it again in the return type, together with undefined for an empty
list.
