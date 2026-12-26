Hints for this exercise, from far to near. Take one at a time.

## Two casts

Both functions end in `as`. Print what each one returns for a good row and
compare the keys and values with the Product interface. The two are wrong in
different ways.

## One place that knows a row

Write one function that takes a row and returns a Product. It is the only
code that knows the column names, and both queries use it. A column that a
query forgot to select is then undefined, and that does not fit either.

## Check, then build

For each column, test the value and throw a TypeError with the column's name
when it does not fit. Beware of tests such as !price: 0 is a fine price. For
in_stock, first make sure that it is 0 or 1 and only then turn it into a
boolean.
