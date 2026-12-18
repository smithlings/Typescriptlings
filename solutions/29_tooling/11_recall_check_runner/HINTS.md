Hints for this exercise, from far to near. Take one at a time.

## The symptom

After the abort, the first check runs its full three seconds, and the
next one starts anyway.

## Who hears about the abort?

Follow `signal` through runChecks. Which code ever looks at it, and when?

## Stopping work that is already running

Cancellation is cooperative: each step has to be told. execFile takes an
option that kills the child on abort, and the loop can check between steps.
