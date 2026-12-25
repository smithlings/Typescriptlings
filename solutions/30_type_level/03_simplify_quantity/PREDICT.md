# Predict before you run

Read shop.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Why does the file not compile with `UpTo<5000>`? Is it that there are 5,000 numbers, or something else?

Something else. The compiler gives up: "Type instantiation is excessively deep and possibly infinite". The type counts by
calling itself, once for each number, and TypeScript follows that only 1,000 steps deep: `UpTo<1000>`
still compiles, and `UpTo<1001>` does not. The depth is the problem, and not the 5,000 numbers.

## Four functions here have a plain number and need a `Quantity`. What did their authors do, and what did the strict type cost the shop?

They wrote `as Quantity`, and then the compiler is quiet. Three of the four did it without a check. The
fourth, `fromPage`, compares first and still needs the `as`, because after a comparison a number is
still a `number` for the compiler.

The type cost the shop its check. `addToOrder` has none, because its type seemed to promise a
right number, and the `as` broke that promise. So 33.33 bags were ordered, and nobody heard of it.

## What did the list of numbers do better than your version, and when would you choose such a list?

It refused `addToOrder(lines, "IVY-3", 501)` in the editor, and with a plain number you hear about it
when the program runs. Here nearly every number comes from a page, a file or a
calculation, and there the type saw nothing at all.

We would choose a list when it is short and people type the values by hand: `1 | 2 | 3 | 4` columns,
the sides of a box, the days of a week. You can write it out, the editor offers the values, and
the message shows all of them.

So for "only 1 to 5,000" start with a plain number and one check that throws a clear RangeError. A
type of its own for checked numbers pays when several functions need the checked number. A
list of numbers is only for short lists.

There is a trick that builds the numbers up to 5,000 out of digits. It is only a few steps deep, so it compiles.
Then 5,001 gets a red line again. But the four callers here still need the same check at run time, and
the next reader has one more riddle to solve.

## Ready? Write yes below once your answers are final.

yes
