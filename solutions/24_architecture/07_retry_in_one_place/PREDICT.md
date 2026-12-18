# Predict before you run

Read gateway.ts, job.ts and retry.ts, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## As shipped, how many requests does captureAll make for one payment while the payments API answers 503 to every request?

9. The job makes 3 attempts, and each attempt calls capture, which itself
   makes 3 attempts. Nested retries multiply.

## Ready? Write yes below once your answers are final.

yes
