Hints for this exercise, from far to near. Take one at a time.

## Ask what a caller wrote

For each entry, picture code written against 2.3.0 that uses the changed
type correctly. Does it still compile and behave the same after the change?
If not, the release is major.

## Inputs and outputs go opposite ways

A caller passes values in and handles values that come out. Accepting more
than before is safe; accepting less is not. Returning less variety is safe;
returning a value the caller has never seen is not.

## The switch in the test

The test shows a caller that handles every state it knows about. Ask what
happens to it when the union it switches over gains a member.
