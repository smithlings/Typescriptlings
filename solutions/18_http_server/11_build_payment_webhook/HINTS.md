Hints for this exercise, from far to near. Take one at a time.

## An order for the work

Write down the questions that a call has to pass before a student gets a place,
and sort them. Which one must come first, because without its answer nothing in
the body can be believed? Part 1 of the header is the part before the payment.

## Honest events are refused

The signature belongs to the bytes that were sent. Take the sample of PROVIDER.md
and compare it with what you hand to `isSignatureOf`. There is more than one way to
write the same JSON, and `120.0` is one of them.

## Two kinds of work

One of the two jobs has to be done before you answer, or a failure is lost: only a
status that is not 2xx makes the provider come back. The other one may take a
minute and is not worth a second delivery. Its errors still need somebody who
hears them (12_promises/06).

## When is an id used up?

Neither before `enrol`, because it can fail, nor after it, because the same event
can arrive in between. In 09_idempotency_keys you kept something else than a yes
or no for each key, something that the second request could wait for.
