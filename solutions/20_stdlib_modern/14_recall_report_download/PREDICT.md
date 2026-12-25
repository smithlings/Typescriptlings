# Predict before you run

Read download.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A timeout with Promise.race whose timer is never cleared.

## Where in the code?

The setTimeout inside timedOut. Nobody keeps its id, so nobody can clear it.
It fires after `ms` also when the file was read long before, and writes its
warning.

## Ready? Write yes below once your answers are final.

yes
