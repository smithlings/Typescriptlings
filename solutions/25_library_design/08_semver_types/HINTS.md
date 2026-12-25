Hints for this exercise, from far to near. Take one at a time.

## Ask what a caller wrote

For each entry, picture code written against 2.3.0 that uses the changed
type correctly. Does it still compile and behave the same after the change?
If not, the release is major. If it does, ask whether the caller can now do
something that was not possible in 2.3.0.

## Inputs and outputs go opposite ways

A caller passes values in and handles values that come out. Accepting more
than before is safe; accepting less is not. Returning less variety is safe;
returning a value the caller has never seen is not. For the union, picture a
switch over the state with a `never` check in its default.

## Who receives a callback's argument?

The callback is passed in, but its parameter is a value your library hands
to the caller's code. Write a caller's callback that takes only "email" and
ask whether it still fits.

## Compiling is not enough

One change makes a return type narrower, and old callers still compile. Look
at the line where such a caller deals with an invoice that does not exist.
