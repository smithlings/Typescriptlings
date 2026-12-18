Hints for this exercise, from far to near. Take one at a time.

## What is Plan?

Hover over Plan: it is string, because the array literal widened to
string[], so any string is a Plan.

## Keep the literals

An assertion after the array literal keeps it a readonly tuple of the
exact strings, and [number] on that is their union.

## One change

Add that assertion to PLANS. isPlan already reads it as readonly.
