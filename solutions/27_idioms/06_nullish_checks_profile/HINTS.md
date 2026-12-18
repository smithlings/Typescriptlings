Hints for this exercise, from far to near. Take one at a time.

## Two kinds of nothing

A field that is optional and also allows null can be missing (undefined)
or present as null. Each check in the file looks for only one of them.

## Where the other one goes

The case a check misses falls through to a template string, which prints
"null" or "undefined" as text.

## One operator for both

?? uses its right side when the left is null or undefined, and ?. stops at
either. Together they turn each function into one line. If you need a
condition instead, x == null (two equals signs) is the one loose comparison
TypeScript code uses on purpose: it is true for both.
