Hints for this exercise, from far to near. Take one at a time.

## Where to look

expenses.ts and report.ts are fine. Everything that fails comes from
parse.ts, and each failure is a habit from an earlier exercise in this
chapter.

## Text that looks like numbers

split gives strings. With the row typed as `any`, a string is stored where
`Expense` promises a number, and `+` then joins text. Once the row is not
`any`, the compiler shows you the line.

## The ends of the file

The loop starts after the header, which is right, but it runs over every
line, including the empty one after the last newline. A loop over the
lines with their positions makes both the skip and the line number plain.

## Errors that carry a message

The caller and the tests expect an Error with the line number in its
message. Check the amount as well as the category: a number that is not a
whole, non-negative count of cents is a bad row too. So is an empty one,
although `Number("")` gives 0.
