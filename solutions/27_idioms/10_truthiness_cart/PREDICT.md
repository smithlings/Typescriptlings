# Predict before you run

Read cart.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does lineTotal({ sku: "mug", unitCents: 900, quantity: 0 }) return?

900. quantity || 1 replaces 0 with 1, because 0 is falsy.

## What does lineTotal({ sku: "sticker", unitCents: 0 }) do?

It throws a RangeError: !line.unitCents is true for a price of 0.

## Ready? Write yes below once your answers are final.

yes
