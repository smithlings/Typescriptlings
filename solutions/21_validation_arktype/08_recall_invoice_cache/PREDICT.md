# Predict before you run

Read invoices.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A Date that comes back from JSON as a string.

## Where in the code?

fromCache. It casts the parsed JSON to Invoice, so dueAt has the type Date
and is a string. daysOverdue then throws "invoice.dueAt.getTime is not a
function".

## Ready? Write yes below once your answers are final.

yes
