# Predict before you run

Read download.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A timeout built from Promise.race leaves its timer running after the work
wins, so the timer must be cleared once the race is decided.

## Where in the code?

The setTimeout inside timedOut. Its id is never kept, so nothing can clear
it, and it fires (and warns) after every read, fast or slow.

## Ready? Write yes below once your answers are final.

yes
