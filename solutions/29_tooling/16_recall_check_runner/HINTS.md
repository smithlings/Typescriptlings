Hints for this exercise, from far to near. Take one at a time.

## The symptom

After the abort, the first check runs its full three seconds, and the
next one starts anyway.

## Who hears about the abort?

Follow `signal` through runChecks. Which code ever looks at it, and when?

## Stopping work that is already running

Cancellation is cooperative: each step has to be told. execFile takes the
option `signal`, as fetch does, and kills the child on abort. Between two
steps the loop can call `signal.throwIfAborted()`.
