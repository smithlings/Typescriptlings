Hints for this exercise, from far to near. Take one at a time.

## Which line can throw?

parsePage has one line, and the call in it throws a TraversalError for any
query that does not fit. The Result type has an error case nobody uses.

## The client's mistake is a value

Calling an arktype type returns the data or an ArkErrors instead of
throwing (21_validation_arktype/02). Each case maps onto one side of the Result.

## Use the summary as the error

For an ArkErrors, return ok: false with its summary, which names the bad
key. Otherwise return ok: true with the parsed page.
