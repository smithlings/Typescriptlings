Hints for this exercise, from far to near. Take one at a time.

## Which statement does the message mean?

It does not mean the code that was taken. The program noticed that one and went on. The next INSERT
fails, and its code is free. So look at what the first failure has left behind.

## You do not want to lose everything

After an error, a transaction in Postgres takes nothing but a rollback. A rollback of the whole
transaction also loses the order and its lines, and then all of it has to be sent again. That is one way out. SQL
also has a point inside a transaction to which you can go back. It is called a savepoint.

## Two statements around the INSERT

`SAVEPOINT name` sets the point, and `ROLLBACK TO SAVEPOINT name` goes back to it. The transaction is
usable again after that, and what came before the point is still in it. Which of the two belongs
before the INSERT, and which one into the `catch`?

## Without an error

An INSERT can also say `ON CONFLICT (code) DO NOTHING`. Then a code that is taken is no error, and
`rowCount` tells whether the row went in.
