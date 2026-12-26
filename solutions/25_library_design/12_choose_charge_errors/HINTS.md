Hints for this exercise, from far to near. Take one at a time.

## What the caller sees today

A refused charge resolves with null. The checkout page then has to remember
to check for null, and nothing says why the charge failed.

## Reject instead

Inside the catch, throw a new error instead of returning. The test reads
`err.message` and `err.cause`.

## Keep the reason

Put the invoice id and the gateway's code (the gateway error's message
contains it) into the message, and pass the caught error as the second
argument's `cause`.
