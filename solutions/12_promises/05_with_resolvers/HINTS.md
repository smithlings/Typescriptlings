Hints for this exercise, from far to near. Take one at a time.

## Two events, one listener

The server can emit "listening" or "error". The code listens only for
the first, so after an error the promise never settles at all.

## Settle both ways

Promise.withResolvers also hands out a reject function. A second once()
listener for "error" can call it with the error it receives.

## Clean up the loser

Whichever event fires first, the other listener is still on the emitter.
Name the two listeners, and in each one remove the other with off()
before settling.
