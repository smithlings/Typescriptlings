Hints for this exercise, from far to near. Take one at a time.

## Two authors

The calls are written by you, and the compiler reads them. The files are written by somebody
else, and arrive later. What could both be compared with?

## One list for both

Write down each text with the names of its places, once. The types of the calls can be taken
from this list, and a check at the start can go through it. 09_types/05_as_const keeps the names
exact. Once you know that a file is an object, `Reflect.get(file, name)` reads a field without an `as`.

## The last argument

A text without places takes no third argument. The rest of the arguments can be a list with a
type of its own, `...rest: Rest<T>`, which is empty for such a text.

## One pass

If you put in one value after the other, the second one also looks into the first value.
`replace` with a pattern that has the flag `g`, and a function, goes through the text once, and nothing in a value is
special.
