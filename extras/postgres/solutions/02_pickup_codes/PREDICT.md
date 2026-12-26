# Predict before you run

Read orders.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The first code that newCode makes up is taken, and the second one is free. What happens at the second INSERT into pickup_codes, and what is in the three tables when placeOrder is over?

It fails too, although its code is free: "current transaction is aborted, commands ignored until end of
transaction block", with the code 25P02. After any error, Postgres refuses every further statement of
the transaction except a rollback. So the customer gets an error, and nothing of the order is
in the tables. SQLite takes back only the statement that failed and lets the transaction go on. That
is why the code worked before.

## A colleague sends the INSERT into pickup_codes through pool and not through client, "because then it is not in the broken transaction". What happens to the very first order, whose code is free?

It fails as well, with "violates foreign key constraint". The pool lends out another connection,
and that one cannot see the order, because the transaction on `client` is not committed yet. Without
the REFERENCES it would be worse: the code would be stored at once, and it would stay when the
order is rolled back. A transaction belongs to one connection, and only what goes through
`client` is part of it.

## Ready? Write yes below once your answers are final.

yes
