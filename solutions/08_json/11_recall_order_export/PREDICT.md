# Predict before you run

Read order_export.ts, then write your answer under each question and save.
The runner does not run the tests until every question has an answer. It
keeps your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A reduce without a start value, which fails on an empty array.

## Where in the code?

The reduce that adds up the cents in summarize. An order with `"lines": []`
passes every check of the shape, because an empty array is a valid array. It
then reaches the reduce, which throws "Reduce of empty array with no initial
value".

## Ready? Write yes below once your answers are final.

yes
