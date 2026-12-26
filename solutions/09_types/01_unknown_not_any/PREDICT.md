# Predict before you run

Read metrics.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## gauge is declared to return number. What does `gauge("42")` return, and does the file compile?

The file compiles, and the call returns the string "42". `reported` is any,
and any fits where a number is wanted, so nobody checks `reported ?? 0`.
`??` replaces only null and undefined, and "42" is neither.

## And `gauge(NaN)`?

It returns NaN. NaN has the type number, so even a check with typeof would
let it through, and it is not null or undefined, so `??` keeps it.
Number.isFinite is the check that refuses it.

## Ready? Write yes below once your answers are final.

yes
