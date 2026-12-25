Hints for this exercise, from far to near. Take one at a time.

## Some refusals lose their reason

An expired token gets its reason back; a revoked one gets an empty body.
Compare how the test's verifier refuses each of them.

## What was thrown?

Not everything thrown is an Error. Look at what the catch block assumes
about the value it caught, and what .message is on a string.

## Describe any thrown value

Narrow the caught value before you use it: an Error gives its message,
and anything else is turned into a string.
