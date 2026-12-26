Hints for this exercise, from far to near. Take one at a time.

## Compare the two invoices

Print an invoice from parseInvoice and the same invoice after the cache
round trip. Look at the type of dueAt in each.

## The compiler believed a cast

fromCache tells the compiler the parsed JSON is an Invoice. Nothing checked
it, and one field is not what the type says.

## Read the cache like any other input

The schema in this file already turns a date string into a Date and
refuses a bad one. Use it in fromCache instead of the cast, in the form
that throws.
