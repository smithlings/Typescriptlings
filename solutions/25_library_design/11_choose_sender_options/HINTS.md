Hints for this exercise, from far to near. Take one at a time.

## Read the call in the test

The test calls createSender with one object. Write the type of that object
first: which keys are required and which may be left out.

## Defaults in one place

Turn the caller's partial options into complete settings once, when the
sender is built, and check the retry count there too. A setting of 0 is a
choice, not a missing value.

## What to hand back

The test reads `settings.url`, `settings.timeoutMs` and `settings.retries`.
A plain frozen object or a class with read-only properties both work.
