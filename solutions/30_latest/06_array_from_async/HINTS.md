Hints for this exercise, from far to near. Take one at a time.

## Read the type error

`Array.from` wants something it can read synchronously. `pages` hands out
each page as a promise.

## Awaiting each value

You need the async twin of `Array.from`, which awaits every value and
gives back a promise of the array.

## Close to the fix

Await that call, then flatten the pages into one list of invoices.
