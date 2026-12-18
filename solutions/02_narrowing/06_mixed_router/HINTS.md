Hints for this exercise, from far to near. Take one at a time.

## Run the tests first

The first test passes. The failure is the attempt of 0: compare how the two
invoice cases fill in the attempt.

## Then make the switch exhaustive

default currently stands for customer.deleted. Give that event its own
case, and let default hold the never check from 05.

## The fallback

One case falls back on any falsy attempt. Use the nullish fallback, as the
other case already does.
