Hints for this exercise, from far to near. Take one at a time.

## Read the type errors in the test

Each error is a caller the signature turned away, or a result the caller
could not use without a cast. Look at what summarize does with its input:
it only goes through it once, in order.

## The least the function needs

`for...of` works on anything with `[Symbol.iterator]`: arrays, readonly
arrays, Sets, Maps, generators. There is a built-in type that says exactly
that. `.length` and `items[i]` do not work on all of them.

## The result

There is already an interface in the file that describes what summarize
returns. The caller's `const cents: number = ...` compiles only if the
return type says so.
