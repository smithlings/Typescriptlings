# Predict before you run

Read request.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A function that writes to data which belongs to the caller.

## Where in the code?

withDefaults assigns to request.headers and returns the same object. The
base request keeps the first request id, so every later call is sent with
that id too. With frozen headers, it throws.

## Ready? Write yes below once your answers are final.

yes
