Hints for this exercise, from far to near. Take one at a time.

## What the compiler can see

Hover over event.data.amount_cents in your editor. Its type is any, so the
compiler has no opinion about what + does with it.

## Where the strings come from

A sender can put "1200" in the JSON as well as 1200. + on a string and a
number joins them as text, and nothing complained.

## Prove the shape

Give the parsed body the type unknown. Then every step down into it needs
a check (is it an object, does it have the key, is the value a whole
number) before the compiler lets you use it. A small helper per step keeps
that short.
