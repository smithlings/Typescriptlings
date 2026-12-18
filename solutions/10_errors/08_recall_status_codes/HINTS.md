Hints for this exercise, from far to near. Take one at a time.

## Look at the response, not the log

The failing test sends an AppError whose code is not in the table, and
the response comes back with status undefined. Follow that code through
toResponse and see which line produced the status.

## What the table gives for a code it does not have

A lookup in a Map for a key that is not there has an answer too, and the
code tells the compiler not to worry about it. The compiler believed it.

## Decide what a missing code means

The header already says: a code the table does not cover is a bug, and
bugs become a logged 500. Let that case fall through to the code that
already does exactly that.
