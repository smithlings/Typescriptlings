# Predict before you run

Read quantity.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does parseQuantity("12px") return as shipped?

It returns the number 12. parseInt reads digits from the start of the text
and stops at the first character that does not fit, here the "p". It does
not say that something was left over, so a typing mistake becomes a
quantity.

## And parseQuantity("1.5")?

It returns 1. parseInt reads whole numbers only, so it stops at the "." and
drops the rest. Somebody asked for 1.5, gets 1, and nobody is told.

## Ready? Write yes below once your answers are final.

yes
