# Predict before you run

Read money.ts and money.test.ts, then write your answer under each question
and save. The runner does not run the tests until every question has an
answer. It keeps your first answers, so you can compare them with what the
tests show.

## As shipped, which amount does fast-check report as the counterexample of the round-trip property?

It reports 0. formatCents(0) gives "$0.0", with one digit after the point,
and parseCents wants two. fast-check finds some failing amount at random, a
different one in each run, and then tries simpler ones for as long as they
fail too. 0 is the simplest integer, so it ends there each time.

## Ready? Write yes below once your answers are final.

yes
