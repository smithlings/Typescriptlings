Hints for this exercise, from far to near. Take one at a time.

## Three waits

A request goes through three waits here: for the headers, for the body, for the save. Find the
line in which each of them happens. Two of them are ended by node, if you tell it when, and
one only by you.

## The limit is set, and nothing happens

If a client stays connected for longer than its limit, read again how node finds out who is late,
and how often it looks.

## It is cut off, and the test fails with "aborted"

That is the error of the body that never came. `await text(req)` stands outside the `try`, and
the `void` in front of `takeOrder` means that nobody looks at its promise. There is no client to
answer any more, so it is enough to catch the error and stop.

## A save that hangs or fails

Both arrive in the same `catch`. Keep the signal in a variable before the save: afterwards
`signal.aborted` tells which of the two it was.
