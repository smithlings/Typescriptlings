Hints for this exercise, from far to near. Take one at a time.

## Compare the lost with the found

Take the table in evidence.md. What do the two lost bookings have in common that
none of the others has? Then look at the notes of the office for the same word.

## Is it hidden or is it gone?

A booking that is missing in the list can be in the table and left out by the
query, or not be in the table. Follow one lost booking through `book` with a
finger on the line, and stop at the first statement that the database refuses.
`SCHEMA` in prices.ts says what it refuses.

## What cannot be taken back

At that point some things have happened already. ROLLBACK undoes those that were
done to the database. Which one was not? When would it be safe to do it? Mind
that the last statement of a transaction can be refused too.

## And who is told?

The guest's browser still shows a success. Look at who learns that `book` went
wrong, and at what app.ts already does with an error that nobody catches.
Then ask the same about a mail that fails after everything is saved: is
"Nothing was booked" still true?
