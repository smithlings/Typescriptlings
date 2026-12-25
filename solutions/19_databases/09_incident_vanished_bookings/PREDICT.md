# Predict before you run

Read the ticket in app.ts, evidence.md and the code, then write your answer
under each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## What happened to the booking of Castillo, step by step, from the click to the mail?

The request is fine, a transaction begins, and the booking is written. The mail is
handed over right then. After that comes the canoe, which the office has taken out
of the list of extras, so the database refuses the row and everything is undone,
also the booking. A mail cannot be undone. The error is written to the log, and
the website is told 201.

## Where in the code is the cause, and which earlier chapters does it come from?

In two places. In `book` in bookings.ts the mail leaves inside the transaction, and
what is written there is provisional until COMMIT (19_databases/05). In app.ts a
`catch` logs the error and goes on as if nothing had happened (10_errors/04). The
list, where the reception sees the problem, is right: the row does not exist, and
no query can find it.

## Everything in evidence.md is true. Which part of it leads nowhere, and how can you tell?

The ROLLBACK lines. They belong to the price import, at two in the morning, and
the lost bookings were made by day. The import only changes prices, and undoing
all of them is what it should do. The useful line was in the table: both lost
guests had ordered a canoe, and nobody who is in the list had.

## Ready? Write yes below once your answers are final.

yes
