Hints for this exercise, from far to near. Take one at a time.

## What is the server waiting for?

Follow one pilot who opens the page and closes it again, while the mast measures nothing. In
which line of `watch` does the server stand at that time, and what does it need to go on?

## Who could wake it?

A generator that waits for an event cannot look at anything else. A check of
`ctx.signal.aborted` inside the loop runs only after the next gust. So the waiting itself has
to end when the client leaves. `on` takes an `AbortSignal` among its options, next to `close`.

## The other end

The server hears that a client has left only if the client leaves. In `waitForCalm`, a `return`
inside the `for await` ends the call. While the loop waits, no line in it runs: who tells
the call that the signal has aborted? The header shows where a call takes one.
