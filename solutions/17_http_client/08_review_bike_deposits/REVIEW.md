# Review: deposits on a slow Saturday

A colleague at a bike hire asks for your review. The tests are green. The whole change
is in `change.diff`, with the line numbers of the new files.

> **Try again when the payment service is slow**
>
> On busy Saturdays the payment service sometimes does not answer at all, or answers 503,
> and the desk page hangs. Each request now gets five seconds, and we try up to three times.
> 503 is its only answer for "too busy": it never sends a 429 ("too many requests, come back later").
> Nothing changes for the pages that use `Deposits`: a page that is closed still stops
> its request, and a booking without a deposit still shows the "Take deposit" button.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

deposits.ts:49 hold is sent again after a timeout, and each request is a new hold on the customer's card
deposits.ts:56 every error becomes "no deposit", so during an outage the desk takes a second one
deposits.ts:62 the caller's signal is replaced by the timeout, so closing the page no longer stops the request

## Next time

## Ready? Write yes below once your answers are final.

yes
