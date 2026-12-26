Hints for this exercise, from far to near. Take one at a time.

## Run the tests first

In the file as it came, four tests fail; after a first repair there are fewer.
Two of the four end up in the same place in the switch, and
the text they get back is about something that never happened.

## What does default stand for?

It was written when customer.deleted was the only type left. A cast has kept
the compiler quiet since refunds were added. Remove the cast and read what
the compiler says about event there.

## Make the switch exhaustive

Give every type its own case, and let default hold the never check from 05.
The next new type is then a compile error.

## The fallback

One of the two invoice cases with an attempt falls back on any falsy
attempt. Compare it with the other one.
