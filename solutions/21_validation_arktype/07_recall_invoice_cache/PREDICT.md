# Predict before you run

Read invoices.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

JSON has no date type. JSON.stringify writes a Date as an ISO string, and
JSON.parse leaves it a string; a cast hides that from the compiler.

## Where in the code?

fromCache. It casts the parsed JSON to Invoice, so dueAt is a string that
the type calls a Date, and getTime() fails on it in daysOverdue.

## Ready? Write yes below once your answers are final.

yes
