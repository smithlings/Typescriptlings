Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

The error points at the object literal passed to envelope. It names a
field Recipient does not have, and suggests one it does.

## Excess property checks

An object literal written straight into a typed spot may only carry known
fields. That is how a misspelled name gets caught here instead of turning
into a missing email at runtime.

## Spell the field the way the interface does

Compare the literal's field names with Recipient's, letter by letter.
