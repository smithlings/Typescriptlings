# Predict before you run

Read money.ts and money.test.ts, then write your answer under each question
and save. The runner does not run the tests until every question has an
answer. It keeps your first answers, so you can compare them with what the
tests show.

## As shipped, which amount does fast-check report as the counterexample of the round-trip property?

0. formatCents(0) is "$0.0", with one digit after the point, and
   parseCents wants two. fast-check shrinks towards 0, so it reports the
   simplest failing amount, not a refund or an odd number of cents.

## Ready? Write yes below once your answers are final.

yes
