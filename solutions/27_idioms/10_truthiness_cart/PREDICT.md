# Predict before you run

Read cart.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does lineTotal({ sku: "mug", unitCents: 900, quantity: 0 }) return?

It returns 900, the price of one mug, although the customer wants none. 0 is
falsy, so `quantity || 1` replaces it with 1.

## What does lineTotal({ sku: "sticker", unitCents: 0 }) do?

It throws the RangeError "sticker has no valid price". `!line.unitCents` is
true for undefined, but also for 0, so a free item counts as one without a
price.

## Ready? Write yes below once your answers are final.

yes
