# Predict before you run

Read latency.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does [10, 9, 1].toSorted() return?

It returns [1, 10, 9]. Without a comparator, toSorted compares the elements
as strings. The string "10" comes before "9", because the character "1"
comes before "9".

## What does p50([120, 9, 1000, 85, 30]) return as shipped?

It returns 30, and the real median is 85. Compared as strings, the order is
1000, 120, 30, 85, 9, and 30 is in the middle of that.

## Ready? Write yes below once your answers are final.

yes
