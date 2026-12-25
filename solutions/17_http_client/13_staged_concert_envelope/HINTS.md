Hints for this exercise, from far to near. Take one at a time.

## Stage 1: start with the two envelopes

Write the type before the code: one type for the envelope that worked and one for the other, joined with
`|`. Then change `fetchConcerts` until its return type is that union. The compiler now shows you where data
is still a hope.

## Stage 1: how does a wrong field deep in the list get out?

08_json/08_build_parcel_tracking has small functions that take a value and its place, and throw. That works here too, as
long as one `try` around the reading turns such an error into an envelope. Give these errors a class of
their own (10_errors/03), so that a mistake in your code does not come out as "damaged".

## Stage 2: in which order do you ask?

First: is there a whole answer? `res.json()` rejects for a connection that broke off and for a text that
is no JSON, and these have different codes, so get the text first and parse it after that. A text that is no JSON
settles nothing yet: with status 503 it is "refused". So go on: does the body hold an error as in API.md? Then the
status. Only then is it worth looking for concerts, and only there is something "damaged". Look also at what stands inside your first
`try`: everything in there becomes "unreachable".

## Stage 3: what is different about a venue?

The address, and how the body is read. Everything between the two is the same. Make one function out of
that part, and give it the address and the function that reads. The type of the envelope then needs a
type parameter for `data`, and one for `meta`.
