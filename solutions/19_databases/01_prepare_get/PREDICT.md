# Predict before you run

Read plans.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does planOf(db, 2) do when account 2 has the plan "team"?

It returns undefined, without an error. The `?` gets no value, so
node:sqlite uses NULL for it, and in SQL `id = NULL` is true for no row, not
even for one whose id is NULL. The only warning came from the compiler,
which saw that accountId was never used.

## Ready? Write yes below once your answers are final.

yes
