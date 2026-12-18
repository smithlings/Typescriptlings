Hints for this exercise, from far to near. Take one at a time.

## Why both are accepted

OrderId is plain string, and a UserId is a string too, so it fits.

## A brand per type

UserId already carries a brand field that exists only in the type. Two
brands with different names make two types that do not mix.

## Copy the pattern

Declare OrderId the same way as UserId, with its own brand name.
