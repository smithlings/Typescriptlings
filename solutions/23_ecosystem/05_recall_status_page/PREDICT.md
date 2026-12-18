# Predict before you run

Read status.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Promise.all rejects at the first failure and throws the other results
away. When every result matters on its own, Promise.allSettled reports
each one.

## Where in the code?

The await Promise.all in the /status handler. One failing check rejects
it, the handler throws, and Hono answers 500 with no report at all.

## Ready? Write yes below once your answers are final.

yes
