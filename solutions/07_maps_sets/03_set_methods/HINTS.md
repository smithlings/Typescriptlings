Hints for this exercise, from far to near. Take one at a time.

## Check both functions

missing returns the permissions the role has instead of the ones it lacks,
and allowed calls missing with its arguments swapped.

## Hand-written set logic is easy to flip

Sets have built-in operations for "in this one, not that one" and for
"every element of this one is in that one".

## Name the operations

missing is the required set minus the granted set. allowed asks whether
the required set is a subset of the granted one. ReadonlySet has those
methods too, or copy into a new Set first.
