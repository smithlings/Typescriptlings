Hints for this exercise, from far to near. Take one at a time.

## Run one test alone

The second test needs three calls and does not get them. Put `.only` behind
its `test` and it passes. So something is left over from the test before it.

## Where does the count live?

A variable outside the function exists once, and every call shares it. In 03
each counter had its own because the variable was made inside the call.

## isRetryable is never called

The options have a field that the function does not even take out. The catch
block should ask it whether this error is worth another try, and a caller who
leaves it out wants every error retried.

## Throw on either reason

Rethrow when the attempts are used up or when isRetryable(err) is false.
