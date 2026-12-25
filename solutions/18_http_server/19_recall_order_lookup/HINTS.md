Hints for this exercise, from far to near. Take one at a time.

## A missing order is a 500

GET /orders/o7 answers 500, and the log for an outage says only
"load order o42". Both come from the same error.

## What does onError look at?

onError decides on err.cause. Follow the error from the store to the
handler and see where the store's error is dropped.

## Pass the store's error along

Catch the store's error by name and hand it to the new Error as its
cause.
