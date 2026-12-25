Hints for this exercise, from far to near. Take one at a time.

## When the handler runs

`Promise.resolve(x)` needs `x` first, so the handler is called before any
promise exists. A throw there leaves `runJob` as an exception.

## Calling inside the promise

You need a way to call the handler so that both a thrown error and a
returned rejection end up as the same rejected promise.

## Close to the fix

There is a static method on Promise, new in ES2025, that takes the
function itself rather than its result.
