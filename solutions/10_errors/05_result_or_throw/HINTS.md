Hints for this exercise, from far to near. Take one at a time.

## The return type already says it

applyCoupon is declared to return a Result. Look at which failures go out
through that type and which ones are thrown past it.

## Two kinds of failure

An unknown or expired code is something a shopper does every day. A
coupon with percentOff 150 is a mistake in the data that only a developer
can fix. The tests treat them differently.

## Return the shopper's failures

For the unknown and expired cases, return the failure shape of the Result
with the matching error string. Leave the RangeError as it is.
