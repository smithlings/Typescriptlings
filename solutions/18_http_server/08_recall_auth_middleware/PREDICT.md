# Predict before you run

Read auth.ts and auth.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

The catch variable is unknown (10_errors/01_catch_unknown): anything can
be thrown, and this verifier throws strings too.

## Where in the code?

The catch in the /api/* middleware casts err to Error and reads .message,
which is undefined for a thrown string, so the 401 body is {}.

## Ready? Write yes below once your answers are final.

yes
