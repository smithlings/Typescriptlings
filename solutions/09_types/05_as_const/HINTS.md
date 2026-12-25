Hints for this exercise, from far to near. Take one at a time.

## What is Plan?

Hover over Plan: it is string, because the array literal widened to
string[], so any string is a Plan. An assertion after the literal keeps the
exact strings.

## What is SeatLimit?

The numbers are lost for another reason. Read what the annotation on SEATS
says about its keys and values. Whatever you write in the object, that is
all the compiler remembers.

## The plan without seats

A key of type string can be any key, so the compiler could not tell that one
plan is missing, and `?? 0` hid it at runtime. Remove the annotation and the
fallback, and the compiler shows you the gap.

## Keep the numbers

SEATS needs the same assertion as PLANS. You can add
`satisfies Record<Plan, number>` behind it, so that a new plan without seats
does not compile.
