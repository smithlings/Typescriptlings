Hints for this exercise, from far to near. Take one at a time.

## Which test fails?

The permanent error test: the operation is called three times, not once.

## isRetryable is never called

The catch block only counts attempts. It should also ask whether this
error is worth another try.

## Throw on either reason

Rethrow when the attempts are used up or when isRetryable(err) is false.
