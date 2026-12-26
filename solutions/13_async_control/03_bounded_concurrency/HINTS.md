Hints for this exercise, from far to near. Take one at a time.

## limit is checked and then ignored

mapLimit validates limit and then starts work on every item at once.
The peak in the failure message is the number of items.

## A fixed number of workers

Start limit workers instead of one task per item. Each worker loops:
take the next unclaimed index, do that item, come back for another,
until no items are left. `Array.from({ length: 3 }, worker)` calls worker three
times and gives a list of the three promises.

## Keep the order

Workers finish in any order, so write each result into a results array
at its item's index rather than pushing. A counter shared by the workers
hands out the next index; read and bump it in one step, before any await.
