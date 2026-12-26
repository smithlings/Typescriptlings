Hints for this exercise, from far to near. Take one at a time.

## The symptom

After two calls with the same base request, both calls have the same
request id, and the base request has headers its owner never set.

## Whose object is it

Follow `request.headers` through withDefaults. Which object is written to,
and which object is returned?

## Say it in the types, then do it

If the interface said the caller's request may not be written to, the
compiler would point at each line. Build the result from the defaults and
the caller's headers, with the caller's winning, in a new object.
