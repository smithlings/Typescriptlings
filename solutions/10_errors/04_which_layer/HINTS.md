Hints for this exercise, from far to near. Take one at a time.

## Follow the outage

In the third test the store throws "connection refused". Trace it: which
layer catches it, what does that layer return, and what does the handler
make of that return value?

## The service has nothing to add

The service cannot fix a broken database or a missing user, so catching
here only hides the difference between the two. The repository already
throws a NotFoundError for a missing row; let errors pass the service.

## The handler is the edge

Move the decision to getUserHandler: a NotFoundError is a 404 and is not
logged; anything else is logged once, with the error itself, and becomes
a 500. Then the null in the service's return type has no reason to exist.
