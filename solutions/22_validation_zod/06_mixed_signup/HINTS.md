Hints for this exercise, from far to near. Take one at a time.

## Two separate problems

A bad form throws instead of returning { ok: false }, and the mismatch
message is not under confirmPassword.

## Failure is a value here

Use the call that returns a result rather than throwing, and build the
error half of the Result from it. zod can flatten an error into messages
keyed by field.

## The mismatch needs a field

The refine has a message and nothing that says which field it belongs to.
Give it a path naming confirmPassword.
