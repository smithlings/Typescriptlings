Hints for this exercise, from far to near. Take one at a time.

## Three promises

Run the tests and take one failure at a time: the error a caller catches,
the clock a caller passes, and the object `usage` returns.

## The clock

The options accept a `now`. Look for every place the limiter reads the
time and ask which clock it reads. Chapter 24 had the same shape with a
trial policy.

## The error and the snapshot

The error class is already written; look at what `take` throws instead.
For `usage`, the type already says read-only, but the value handed out is
the limiter's own record. Give the caller something that is not.
