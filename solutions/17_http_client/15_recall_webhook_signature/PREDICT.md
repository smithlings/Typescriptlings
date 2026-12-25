# Predict before you run

Read deliver.ts and deliver.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A forgotten await.

## Where in the code?

The x-signature header in deliver. sign is async, so `${sign(secret, body)}`
puts a promise into the text, and every webhook is sent with "sha256=[object
Promise]". The receiver answers 401.

## Ready? Write yes below once your answers are final.

yes
