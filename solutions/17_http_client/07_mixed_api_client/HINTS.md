Hints for this exercise, from far to near. Take one at a time.

## Two failing tests, two places

One test wants an HttpError with a status; the other wants a 503 to reach
the caller of orderOrUndefined.

## The one request function

#request parses every body, error pages included. That is the place to
turn a non-2xx response into an HttpError carrying its status.

## Catch only what you can handle

orderOrUndefined catches everything. Return undefined only for an
HttpError whose status is 404, and rethrow anything else.
