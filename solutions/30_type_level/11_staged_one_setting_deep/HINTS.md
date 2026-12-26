Hints for this exercise, from far to near. Take one at a time.

## Stage 1: walk before you write

Follow the path from the top, and look at each step whether there is such a place. Do the walk
by hand for `["shop", "name", "length"]` and for `["tags", "length"]`.

## Stage 1: what is new

To change something three steps down, change something two steps down in the part that the first
step leads to, and put the result into a copy. That is a function that calls itself. `{ ...old, [key]: value }`
copies an object and replaces the field whose name is in `key`. For a list, `old.with(key, value)` does the same.
When the path is empty,
the old value is in your hands, and you can compare its kind with the new one. `Object.hasOwn(value, key)`
says whether an object or a list has this key itself. `in` also finds keys that all objects share. Ask about the kind
of the key too: a list wants a number, because it has a `length` of its own, and an object wants a text. A text has
nothing inside.

## Stage 2: the same walk in a type

The type walks through the type of the settings as the program walks through the settings. Both
take the first key off the path (`[infer Key, ...infer Rest]`), go one step in, and do the same with the rest.

## Stage 2: where the walk ends

When no key is left, what you hold is the type of the value, if it is a text, a number or true/false. A text with
a key left is a dead end, although `"length"` is in its `keyof`. In every dead end
answer with a text that says what is wrong, as the open routes in 08_optional_route_parts do. No
real value fits it, and the caller reads it.
