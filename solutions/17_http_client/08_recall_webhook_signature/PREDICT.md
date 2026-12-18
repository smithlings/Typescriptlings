# Predict before you run

Read deliver.ts and deliver.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A forgotten await (12_promises/01_forgotten_await): sign is async, so
calling it without await gives a Promise, not the hex string.

## Where in the code?

The x-signature header in deliver: `sha256=${sign(secret, body)}` turns
the Promise into the text "[object Promise]".

## Ready? Write yes below once your answers are final.

yes
