# Predict before you run

Read metrics.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## gauge is declared to return number. What does `gauge("42")` return, and does the file compile?

It compiles, and it returns the string "42". reported is any, and any is
assignable to number, so the compiler accepts `reported ?? 0` as a number
without checking anything. ?? only replaces null and undefined.

## And `gauge(NaN)`?

NaN. NaN is a number and is not nullish, so it passes straight through.

## Ready? Write yes below once your answers are final.

yes
