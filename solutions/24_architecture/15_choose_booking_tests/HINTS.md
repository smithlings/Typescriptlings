Hints for this exercise, from far to near. Take one at a time.

## What the rules ask for

Read hall.ts and write down each call on `store`. That is all a store for the tests has to
be able to do.

## New for every test

Where is the store made: once, when testing.ts is loaded, or inside `testStore`? 24_architecture/04 shows
what happens to tests that share one.

## Two ways

An array and two calls of `filter` are enough for a store of your own. Or give `SqliteStore` a
`new DatabaseSync(":memory:")`, as the last test in hall.test.ts does.
