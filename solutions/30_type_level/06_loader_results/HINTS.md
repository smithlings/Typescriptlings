Hints for this exercise, from far to near. Take one at a time.

## One loader first

Forget the object for a moment. Write a type `Part<One>` for a single loader and try it on
`() => number`, then on `(id: string) => Promise<Team>`. Point at the names in the editor
to see what comes out.

## Match the shape, name the piece

A pattern after `extends` looks like the thing it describes: a function type with `infer` where
the result stands, or an object type with `infer` in two of its fields. If your type comes out as
`never` for a loader that takes an id, look at the parameters in your pattern. A function
that needs a text is not a function that takes anything.

## Two shapes, two answers

A promise has to be opened, and the built-in type `Awaited<T>` does that. For an object with a
fallback, the page can get one thing or the other, and a type can say "or".

## Then all of them

A mapped type goes through the names of an object type and keeps them. At run time each
loader needs its own `try`, inside the function that runs at the same time as the others.
Building the object is the one place where the compiler cannot follow you.
