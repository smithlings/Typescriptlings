# Predict before you run

Read receipts.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Optional chaining belongs on data that may be missing. Put on data that
must be there, it turns a loud failure into a quiet wrong answer.

## Where in the code?

The customer is marked optional in the schema, and receiptRecipient reads
it with ?. and falls back to the shop's own inbox. An event without a
customer passes and its receipt goes to the wrong place.

## Ready? Write yes below once your answers are final.

yes
