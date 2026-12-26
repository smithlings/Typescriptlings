Hints for this exercise, from far to near. Take one at a time.

## Count the loops

Three files import retry. Follow one payment from the job down to the
request and multiply.

## Three questions

For each of the three retries, list everything it repeats. Then ask, for
each thing on the list, what happens when it is done a second time although
the first time worked. The doc comments in gateway.ts say what the payments
API does.

## Too much knowledge, too little knowledge

The client sees a path and a body, and cannot tell a charge from a capture.
The job repeats two steps together, and the second is a mail. One method
knows that its single request can be repeated.

## What the other two do

They keep their work and lose the loop: one request in the client, throwing
as it does now, and one capture and one mail in the job, which still
collects what failed. A retry in the job around `capture` alone is right too,
when the gateway then has none: what counts is what the loop repeats.
