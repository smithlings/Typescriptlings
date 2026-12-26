Hints for this exercise, from far to near. Take one at a time.

## Every error gets the same answer

onError answers every error with 500 and its own message, and never logs.
Read the three routes in the test and what each expects.

## Known errors first

NotFoundError and ConflictError are expected outcomes. Check for each
class and answer with its status and message, without logging.

## Then the unknown ones

For anything else, call log with the error once and answer 500 with a
fixed body that says nothing about the error.
