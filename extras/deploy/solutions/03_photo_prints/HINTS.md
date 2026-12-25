Hints for this exercise, from far to near. Take one at a time.

## Where can the signal arrive?

There are three places in the loop where the worker waits: for a job, for a print, and for the report. For each one, write
down who has the job at that moment, and what has to happen to it. The code asks only once in each round
whether it has to stop.

## Two signals

`stopping` says: begin nothing new. It does not say: drop what you have. The print needs another signal, which comes
`graceMs` later. Make an `AbortController` of your own for it.

## A limit for something that may never end

`Promise.race` goes on when the first promise settles. Let the print race against a promise that settles when the time
is up, and look at who has won. The loser is still there: a print that fails later must not become an unhandled rejection
or a second report. `take` needs the same limit and the same signal. When you abort, `take` may reject at once: say first that
the time is up, or catch that error.

## The end

Nothing may keep the program alive once the last job is settled. A timer that nobody clears does. `finally` is a good
place for that.
