# Predict before you run

Read timeout.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does withDefaults({ timeoutMs: 0, userAgent: "" }) return as shipped?

It returns { timeoutMs: 5000, userAgent: "typescriptlings/1.0" }, so both
choices of the caller are lost. `||` takes the value on its right whenever
the one on its left is falsy, and 0 and "" are falsy. `??` does that only
for undefined and null.

## Ready? Write yes below once your answers are final.

yes
