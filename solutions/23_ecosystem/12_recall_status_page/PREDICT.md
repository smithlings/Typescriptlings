# Predict before you run

Read status.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Promise.all, where every single result matters.

## Where in the code?

The `await Promise.all(...)` in the /status handler. When one check fails,
it rejects, the handler throws, and Hono answers 500 "Internal Server Error"
without a report.

## Ready? Write yes below once your answers are final.

yes
