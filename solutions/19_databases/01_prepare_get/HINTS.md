Hints for this exercise, from far to near. Take one at a time.

## Compare the SQL with the call that runs it

The query has one ? in it. Count the values the statement is run with.

## A ? without a value is not an error

node:sqlite binds every placeholder that gets no argument to NULL, and
`id = NULL` is never true in SQL, so the query finds no row and get()
returns undefined.

## Give the placeholder its value

The account id is already a parameter of planOf. It belongs in the call
that runs the statement, in the position of the ?.
