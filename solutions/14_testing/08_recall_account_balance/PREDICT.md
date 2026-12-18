# Predict before you run

Read ledger.ts and ledger.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Money in whole cents (01_basics/05_money_cents): adding dollar
fractions as floats leaves a tiny error.

## Where in the code?

sum() adds Number(entry.amount) in dollars, so 0.10 + 0.20 - 0.30
is not exactly 0 and settled() compares it with ===.

## Ready? Write yes below once your answers are final.

yes
