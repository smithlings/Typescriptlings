# Predict before you run

Read orders.ts and orders.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A new error that does not keep the original one as its cause.

## Where in the code?

The catch in loadOrder. It throws a new Error with the id of the order and
drops the error of the store. onError looks at err.cause for a
NotFoundError, finds undefined, and answers 500.

## Ready? Write yes below once your answers are final.

yes
