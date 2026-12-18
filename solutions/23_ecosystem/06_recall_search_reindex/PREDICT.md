# Predict before you run

Read reindex.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Mapping a list to one promise per item starts every item at once. The
number of pushes open at a time has to be capped.

## Where in the code?

pushAll maps every id to a push inside one Promise.all, so all forty open
together and the search service refuses all but four.

## Ready? Write yes below once your answers are final.

yes
