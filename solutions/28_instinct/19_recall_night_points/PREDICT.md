# Predict before you run

Read merge.ts, then write your answer under each question and save. The runner does not run the
tests until every question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## Which idea from an earlier chapter do you think this is?

Changes that belong together, and nothing that keeps them together.

## Where in the code?

From the first addition until the old account is deleted. The first loop has given the points to the
new accounts, and only the second one deletes the old accounts. If the job stops in between, the
old account still has its points and its row in `merges`. The next run finds both and adds them
again.

A little later there is a second gap. If the old account is gone and its row in `merges` is not,
the next run adds the points of an account that does not exist. That is NULL, the table refuses it, and the
job throws every night until somebody looks.

## Ready? Write yes below once your answers are final.

yes
