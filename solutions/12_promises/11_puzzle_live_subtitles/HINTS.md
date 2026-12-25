Hints for this exercise, from far to near. Take one at a time.

## Two times for each sentence

Write down for each of the three sentences when its request starts and when its line appears.
Which of the two depends on another sentence, and on which one?

## Who can tell you that line 2 is there?

`say` returns nothing, so it cannot wait itself. But it can start something that waits, and
keep the promise of it in a field. What would the next call of `say` do with that promise?
And what would `end` do with it? Before the first sentence the field can hold
`Promise.resolve()`, a promise that is done already.

## A failure comes when it likes

A request that has started can fail while your code still waits for an earlier line. At
that moment somebody must already be listening. 12_promises/06 shows what happens otherwise.
Turn the failure into a line right where you start the request, with `.catch(() => ...)`:
what that function returns takes the place of the answer.
