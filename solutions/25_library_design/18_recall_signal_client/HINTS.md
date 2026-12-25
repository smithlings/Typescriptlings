Hints for this exercise, from far to near. Take one at a time.

## The symptom

The warning comes after some hours, never in a short test. The display makes one call after the other, and
all of them end well. So something is left behind by calls that are over.

## Who lives how long?

Write down for each object how long it lives: the client, the call, the signal of the
display. Then look for a long-lived one that is told about a short-lived one.

## When does `once` help?

`once` removes the function after it was called. How often does the display abort on a
normal day? `finally` already tidies up one thing there. For the other, a signal has the method
`removeEventListener`. It takes the name of the event and the same function that was added, so
that function needs a name.
