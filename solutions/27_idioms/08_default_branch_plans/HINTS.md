Hints for this exercise, from far to near. Take one at a time.

## Which plans have a case

List the members of Plan, then the cases in the switch. The ones without a
case get whatever default returns.

## Why the compiler said nothing

A default branch handles every value, so as far as the compiler knows the
switch is complete, today and after any new plan is added.

## Make the leftover impossible

Give every plan its own case. In default, the remaining value should have
no possible type left: assign it to a variable typed never, then throw. A
plan added later becomes a compile error on that line.
