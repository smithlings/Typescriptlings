Hints for this exercise, from far to near. Take one at a time.

## The symptom

A typo in the column name gives a report in arrival order and no error.
What does a row hold under a name it does not have?

## Where the name is typed

Look at the type of the column parameter, and at the cast that lets the
code index a row with it.

## Let the compiler know the columns

`keyof SlowQuery` accepts only the names of its fields. To sort, you need
only the fields that hold numbers. A union of those names, written by hand,
is enough, and then the row can be indexed without a cast.
