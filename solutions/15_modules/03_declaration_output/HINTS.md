Hints for this exercise, from far to near. Take one at a time.

## Two kinds of failure

The type check compares the fields that users see with the three that were
promised, and there is one too many. The last test lists exports whose type
nobody wrote down. Both come from the same habit.

## What the reader of a .d.ts needs

A .d.ts has no function bodies and no calculations. For every export, look
at the text alone and ask whether it states the type. LEVELS does. A
multiplication and a function call do not.

## Name the promise

Declare and export an interface with the three fields users may rely on, and
use it wherever a line leaves this file. Once the return type says three
fields, the compiler also points out the fourth one in the returned object.
