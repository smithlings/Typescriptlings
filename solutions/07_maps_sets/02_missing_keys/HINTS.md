Hints for this exercise, from far to near. Take one at a time.

## Read the type error

get returns boolean | undefined, and the function promises boolean. The
compiler wants to know what undefined means here.

## Decide what missing means

The test says a flag nobody configured is off.

## A fallback only for missing

Use an operator that replaces undefined and nothing else, so a configured
false stays false.
