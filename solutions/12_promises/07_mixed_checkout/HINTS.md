Hints for this exercise, from far to near. Take one at a time.

## Three tests, three ideas

One test checks that both lookups start together, one checks stock
handling (already right), and one checks the error from a failed lookup.
Take the failures one at a time.

## Start both lookups together

The stock lookup is only made after prices has answered. As in
02_promise_all, start both and wait for them together.

## Wrap the failure where it happens

A failed lookup must become new Error("price cart") with the original as
its cause (10_errors/02_cause). The wrapping must happen where the waiting
happens, inside a try, or the rejection slips past it (04_return_await).
