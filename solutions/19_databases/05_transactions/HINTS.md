Hints for this exercise, from far to near. Take one at a time.

## Follow a transfer to account 99

The debit runs and succeeds, then the credit finds no account and throws.
Nothing undoes the debit.

## Both updates belong to one unit

Start a transaction before the first update and commit it after the last.
If anything throws in between, the database must be rolled back.

## Roll back, then let the error go

Wrap the two updates in try/catch. In the catch, roll back and throw the
same error again so the caller still sees it.
