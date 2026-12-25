# Predict before you run

Read auth.ts and auth.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A caught value that is treated as an Error without a check.

## Where in the code?

The catch in the /api/* middleware. `(err as Error).message` is undefined
when the verifier throws a string, and c.json leaves that key out, so the
client gets a 401 with the body {}.

## Ready? Write yes below once your answers are final.

yes
