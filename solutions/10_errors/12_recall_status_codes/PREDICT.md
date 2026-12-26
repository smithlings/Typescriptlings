# Predict before you run

Read respond.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A key that is missing from a Map.

## Where in the code?

The line `statusByCode.get(err.code)!` in toResponse. For a code that is not
in the table, status is undefined. The response goes out like that, and
nothing is logged, because the function returns before it reaches the log.

## Ready? Write yes below once your answers are final.

yes
