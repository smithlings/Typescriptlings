Hints for this exercise, from far to near. Take one at a time.

## Follow two sales

Write down what each process does, line by line, for 10 seats and sales of 2
and 5, with the second sale completely done between two lines of the first.
What does the first one still believe?

The two writes are in a transaction, and they were never the problem. The
decision rests on the number that was read, so the read belongs to it too.

## When moving BEGIN gives "database is locked"

A plain BEGIN lets both processes read. The first to write wins, and the
other holds an old picture of the data: SQLite refuses its write, and waiting
would not help. A transaction that is going to write has to say so when it
begins: `BEGIN IMMEDIATE` takes the write lock at once, before anything is read.

After some errors there is no transaction to roll back: when beginning itself
fails, or when SQLite has rolled back by itself, as on a full disk. A ROLLBACK
then throws, and hides the real error behind its own. `db.isTransaction` tells.

## Why not subtract in SQL?

`seats_left = seats_left - ?` keeps the count right without a lock, and is
often all you need. Here the price comes from the number that was read, so it
would still be the price for a moment that has passed.

## In a real service

Open the database with `{ timeout: 5000 }`, so that a sale waits for the lock
instead of failing at once. Never wait for a person or another service while you
hold the lock: one buyer who types card data for five minutes would close the box
office for everybody. A flag or a queue in the module cannot replace the
lock: the two processes do not share their variables, only the file.
