Hints for this exercise, from far to near. Take one at a time.

## What does the constructor generate?

The modifiers in the parameter list create and assign fields. That is
code, which Node will not write for you when it deletes types.

## Fields that are private at runtime

Object.keys sees ordinary properties, private or not in TypeScript.
Fields whose names start with # are invisible to it.

## Declare, then assign

Declare three # fields in the class body, give the constructor plain
parameters, assign each field from its parameter, and read the # fields
in issue.
