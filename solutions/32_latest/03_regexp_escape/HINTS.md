Hints for this exercise, from far to near. Take one at a time.

## What the RegExp sees

The term goes into `new RegExp` as it is. In a pattern, "." means any
character and "+" and "$" mean something else again.

## Treat the term as text

Every character that means something in a pattern needs a backslash in
front of it before the term is put inside the pattern.

## Close to the fix

RegExp has a static method, new in ES2025, that does that escaping for
the whole string.
