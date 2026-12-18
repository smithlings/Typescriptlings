Hints for this exercise, from far to near. Take one at a time.

## Read the compile errors

profile is optional, and so is avatar. The code reads through both as if
they were always there.

## Stop safely at a missing step

Each access through an optional field can stop and give undefined
instead of throwing.

## Then supply the fallback

When the chain gives undefined, fall back to the default URL with the
operator from 02_nullish.
