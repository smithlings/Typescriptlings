19_databases/05_transactions

There, one transfer had two statements, and an error stopped it between them. Here the same gap
is hidden by the loops: all additions stand together, all deletions stand together, and each
loop looks complete. The report also points somewhere else. "Started again" sounds as if the
second run were to blame, but it did what the tables told it.

Moving the points, deleting the account and crossing it off in `merges` have to happen together.
One transaction for each customer does that, and so does one for the whole night. With one for
each customer a stopped job keeps what it has finished, and other programs never wait long for
the database.
