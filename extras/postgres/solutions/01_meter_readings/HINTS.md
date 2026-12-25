Hints for this exercise, from far to near. Take one at a time.

## Start with the first message

Postgres found something in the statement that it cannot read. The table in the README shows its
placeholders. Once the statements run, compare what a test got with what it wanted: is it another
value, or the same one with another type?

## What pg gives you

`pool.query<Reading>` is your promise to the compiler, and nothing checks it. The README lists what pg makes
of a `bigint`, a `numeric` and a `date`, and why. Describe a row the way it really arrives, and
build the `Reading` from it. For the day, you can choose in the SQL what arrives.

## What can somebody else do in between?

`addReading` sends two statements, and between them another reading can arrive. A transaction
does not change that, because the highest id is a question about the table and not about your row. Can the
statement that makes the row also give back its id?

## The list is one value

With one placeholder for each name, the SQL is different for every list, it breaks for an empty one, and
there is a limit. Postgres knows arrays, and pg turns an array of JavaScript into one. The README
shows how to ask whether a value is in it.
