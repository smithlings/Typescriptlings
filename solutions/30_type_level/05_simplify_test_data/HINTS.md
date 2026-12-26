Hints for this exercise, from far to near. Take one at a time.

## What does the type promise?

`DeepPartial` says that everything may be missing, on every level. Who fills the gap in
`lines: [{ pieces: 3 }]`? Follow the value through `anOrder`, and look at what the `as` says about
it.

## Two gaps, two functions

A test wants to leave out fields of an order, and sometimes fields of a line. Each of the two has a
function already. When `anOrder` gets only whole lines, it has nothing to fill in there.

## One level is enough

The built-in type `Partial<T>` makes the fields of one level optional, and leaves what is
inside them alone. With it, no `as` is needed. But it lets `{ at: undefined }` through, and a spread
copies that `undefined` over the example. A default in the parameter, as in `{ sku = "BOX-1" }`, stands
in for a missing field and for `undefined` too.

## Two tests, one line

If the example order lives outside the function, everybody gets the same list and the same `Date`.
