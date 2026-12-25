Hints for this exercise, from far to near. Take one at a time.

## Which operator cannot see the difference?

Go through the shipped code with "not sent" and with null, and mark each place after
which the two look the same. Would the operator that you want to use instead tell them apart?

## Three steps

Find out what was asked for. Decide what the row should be. Write it. Only the last step
touches the table, and it happens once. 08_json/05 shows what JSON can say about a field
that is missing, and 19_databases/03 what a table can.

## Something in the language asks exactly this question

You need a fallback that is used for undefined and not for null. Think of what a
default value in a pattern does when it meets null. A schema can say for each field whether it may be
missing, with `.optional()`, and whether it may be null, with `.nullable()`. `z.strictObject` refuses
a field that the schema does not list.
