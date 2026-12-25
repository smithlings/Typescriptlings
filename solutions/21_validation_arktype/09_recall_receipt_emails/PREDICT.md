# Predict before you run

Read receipts.ts and webhook.ts, then write your answer under each question
and save. The runner does not run the tests until every question has an
answer. It keeps your first answers, so you can compare them with what the
tests show.

## Which idea from an earlier chapter do you think this is?

`?.` with a fallback, on data that must be there.

## Where in the code?

unpack in webhook.ts, at the email. When the event has no customer, `?.`
gives undefined, and `??` puts in the address of the shop. The schema in
receipts.ts runs after that and sees a valid email.

## Ready? Write yes below once your answers are final.

yes
