# Predict before you run

Read rates.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A promise that is returned from inside a `try` without `await` leaves the `try`
before it has settled, so the `catch` never sees it fail.

## Where in the code?

The line `return readRates(...)` in currentRates. The first file ends the loop,
whether it is in order or not, and its error goes straight to the shop.

## Ready? Write yes below once your answers are final.

yes
