Hints for this exercise, from far to near. Take one at a time.

## Who is listening

At the moment the invoices request fails, which line of loadDashboard is
running? Is anything attached to the invoices promise at that moment?

## Await one thing

The code awaits two promises one after the other. While it waits on the
first, the second has no handler. Wait on both at the same time instead.

## A combinator

There is a Promise helper that takes several promises, attaches a handler
to every one of them at once, and rejects with the first failure.
