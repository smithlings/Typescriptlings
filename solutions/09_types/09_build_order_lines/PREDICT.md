# Predict before you run

Read line.ts and basket.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Somebody repairs `together`, `changePieces` and `weekly`, so that all three call `newLine`. Is the shop safe then?

For today, yes. But the next part that writes `{ sku, pieces }` compiles again, and nothing
reminds anybody of `newLine`. That is how the 600 bags got out: the check was good, and
nobody called it.

## In the exercise before, one check inside `addToOrder` was enough. Could you do the same here? Where would that check stand?

There is no such place. In that shop every line went through one function. Here each part
makes lines itself, and the first one who could look at all of them is the person at the van.
Then the customer has already paid for 600 bags. So the check has to stand where a line is
made, and the type has to say that it was made there.

## What does your type cost the people who use it, and when would you leave it out?

Nobody can write a line by hand any more, not even `{ sku: "FERN-1", pieces: 20 }` in a
test. Everything goes through `newLine`, also numbers that everybody can see are fine. And a
colleague who forgets it reads that a number is not a `Quantity`, which helps only if that name
leads to `newLine`. A comment at the type does that.

The plain version costs nothing until somebody forgets the check, and then it costs a van.
We would leave the type out while one function makes all lines, in a small script, and in a
package for strangers. It pays here because many places make lines, and the one who gets
hurt is far away from all of them.

## Ready? Write yes below once your answers are final.

yes
