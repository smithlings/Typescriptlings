# Predict before you run

Read quantity.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does parseQuantity("12px") return as shipped?

12. parseInt reads the digits at the start and stops at "p" without complaint.

## And parseQuantity("1.5")?

1. parseInt stops at the ".", so a fraction is cut to its whole part.

## Ready? Write yes below once your answers are final.

yes
