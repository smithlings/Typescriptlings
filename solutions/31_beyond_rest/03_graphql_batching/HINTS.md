Hints for this exercise, from far to near. Take one at a time.

## Who calls the database?

Follow one query with 30 loans. Which function calls `store.members`, how often does it run, and
how many ids does it hand over each time? The store takes a list.

## A place to collect

Write a class with a method `load(id)` that returns a promise. The first `load` starts a new
batch, and the ones after it add their id to the same batch. After `setImmediate`, one call to
`store.members` fetches all ids, and each promise gets its own row. The rows come in any order,
so a `Map` from id to row helps.

## The second round

When the batch is on its way, its list is closed. Somebody who asks from then on, such as the
resolver for the sponsor, needs a new batch. And if the call fails, every promise of the batch
has to reject, or the answer never comes.

## Whose batch is it?

What the store returns depends on the viewer. So a batch, and everything it remembers, belongs
to one request. There is an object that is made anew for each request, and all resolvers get it.
