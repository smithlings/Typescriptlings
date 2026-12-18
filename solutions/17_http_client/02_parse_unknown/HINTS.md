Hints for this exercise, from far to near. Take one at a time.

## What did the cast promise?

forecast says it returns a Forecast. Find the line that makes that claim
about the body, and ask who checked it.

## A cast checks nothing

as Forecast tells the compiler to believe the shape. A body with
celsius: "cold" passes straight through.

## Narrow it instead

Read the body as unknown, check it with the guard already in the file,
and throw an Error saying "unexpected body" when the check fails.
