Hints for this exercise, from far to near. Take one at a time.

## Two layers

The @ts-expect-error lines are about the types; the Reflect.set tests are
about the values at runtime. Each needs its own change.

## The types

A `readonly` array type has no `sort` or `push`, and a `readonly` field
cannot be assigned. Both belong on what the methods return and on Plan.

## The values

Either give the caller something it cannot write to, or something that is
its own. Object.freeze is one level deep, so the array and each plan need
it. Either way, take your own copy of the constructor's input.
