Hints for this exercise, from far to near. Take one at a time.

## Read the failure

The test runner reports an unhandled rejection: "audit service
unavailable". Find the promise that rejected with nobody listening.

## void only hides it from the linter

void says "I am not awaiting this on purpose", and that part is right:
signup must not wait for the audit. But the rejection still has nowhere
to go.

## Give the rejection a handler

Without awaiting, attach a handler for the rejection to the audit
promise with `.catch((err) => ...)`, and pass the error to deps.logError there.
