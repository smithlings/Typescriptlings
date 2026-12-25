Ask for one hint at a time. The first three ask questions, and the last one names the statements.

## Between looking and taking

Two servers look at the same row at the same moment, and both see that nobody is working. Which of your statements decides
who gets the job? Does it look again, by itself, at the moment when it writes?

## Dead or slow?

From outside, the two look the same. Write down everything that a server still does after its `ask` has ended. For each of these
steps, assume that ten minutes are over and somebody else has begun. And what if a shop has just locked the file when
you want to save tours that cost 30 euros?

## Whose turn is it?

A server can have two calls open for the same night. How does the one that ends know which traces in the database
are its own?

## The statements

Keep one row for each night, with the number of the call, the time until which it may run, and the tours.
`INSERT ... ON CONFLICT (night) DO UPDATE SET ... WHERE ... RETURNING` looks and takes in one step. Its `WHERE`
lets a new call begin only if there are no tours and the time is over, and only the server that gets a row back
calls `ask`. After `ask`, one `UPDATE` saves the tours `WHERE tours IS NULL`. If `ask` failed, another one ends the time,
but only `WHERE` the number is still that of this call.
