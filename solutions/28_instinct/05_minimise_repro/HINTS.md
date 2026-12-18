Hints for this exercise, from far to near. Take one at a time.

## Cut the obvious first

Formatting, sorting, validation, tax and coupons run on every order, but
does the crash need them? Cut one, rerun, keep the cut if the crash stays.

## Which order

Remove orders from the test input in your head: which one is enough to
crash? Then keep only the code that order goes through.

## Follow the undefined

The stack trace names the line that reads .cents, but the undefined was
made earlier. Keep the step that produces it and the data it reads from;
that pair is the reproduction.
