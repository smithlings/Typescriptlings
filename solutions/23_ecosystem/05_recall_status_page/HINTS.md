Hints for this exercise, from far to near. Take one at a time.

## Where does the 500 come from?

The handler never returns 500 itself. Something in it throws, and Hono's
default error handler answers for it.

## One failure, every result lost

The line that waits for the checks rejects as soon as one check rejects,
and the outcomes of the others are gone with it.

## Wait for every outcome

Wait in a way that never rejects and gives one outcome per check. Mark
each name "up" or "down" from its outcome, and choose 200 or 503 from all
of them.
