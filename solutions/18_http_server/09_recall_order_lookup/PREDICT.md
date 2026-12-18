# Predict before you run

Read orders.ts and orders.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Keeping the original error as the cause (10_errors/02_cause).

## Where in the code?

The catch in loadOrder throws a new Error without the caught error,
so onError never sees the NotFoundError behind it.

## Ready? Write yes below once your answers are final.

yes
