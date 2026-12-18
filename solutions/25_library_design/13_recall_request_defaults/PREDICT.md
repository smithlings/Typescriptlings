# Predict before you run

Read request.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Readonly: a function given data it does not own writes to it instead of
returning a new value (06_objects_classes/02_readonly).

## Where in the code?

withDefaults assigns into request.headers and returns the same object, so
the caller's base request is changed for every later call.

## Ready? Write yes below once your answers are final.

yes
