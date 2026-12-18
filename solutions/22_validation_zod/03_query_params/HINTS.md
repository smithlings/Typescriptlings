Hints for this exercise, from far to near. Take one at a time.

## Only archived is wrong

Numbers and defaults already work. Run the tests and look at what
?archived=false and ?archived=maybe produce.

## What Boolean() does with a string

z.coerce.boolean() calls Boolean() on the input, and Boolean() is true for
every non-empty string, "false" and "maybe" included.

## Parse the flag, do not coerce it

zod has a schema made for boolean strings: it accepts "true" and "false"
(and a few pairs like "1"/"0"), and refuses anything else. Its name joins
"string" and "bool".
