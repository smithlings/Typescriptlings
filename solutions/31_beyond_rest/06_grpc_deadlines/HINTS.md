Hints for this exercise, from far to near. Take one at a time.

## The server first

What does the warehouse give for a part that does not exist, and what does the server do with
it? It has to say so with a code. The header has the line for a room.

## How long is too long?

Without a deadline a call waits for as long as the server likes. The options of a call come after
the request, as a second object. That ends the waiting of the client. The search in the
warehouse has a `signal` as well: who aborts the one that it gets now?

## Sort the codes

Catch the error of the call. Three codes have a meaning for the caller of `priceOf`: one of them
means undefined, and two mean "try later". Throw everything else again, or a mistake in the
server looks like a busy day.
