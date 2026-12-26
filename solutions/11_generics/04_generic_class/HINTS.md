Hints for this exercise, from far to near. Take one at a time.

## Two problems

The file does not type-check because the test writes TtlCache<Session>,
and the class takes no type argument. Once it does, a second test fails
at runtime. Take them one at a time.

## The value type belongs to the class

Every unknown in the class stands for the same thing: the kind of value
this cache holds. Give the class a type parameter and use it in the map,
in set and in get.

## The edge of the ttl

An entry set at 0 with a ttl of 1000 is expected to be gone at exactly
1000. Read the comparison in get and ask what it says at that moment.
