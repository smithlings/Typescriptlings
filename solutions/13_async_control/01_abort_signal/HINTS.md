Hints for this exercise, from far to near. Take one at a time.

## Who looks at the signal?

exportRows passes the signal on to fetchRow and never reads it itself.
Aborting the controller only marks the signal as aborted, and a fetchRow
that ignores it (as the test's does) keeps going, and so does the loop.

## Look between the steps

The work happens one row at a time. The natural moment to notice an
abort is before fetching the next row.

## Stop with the reason

AbortSignal has a method that throws the signal's reason if it has
aborted and does nothing otherwise: `signal.throwIfAborted()`. Call it at the top of each pass of
the loop.
