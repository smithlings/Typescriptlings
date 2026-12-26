Hints for this exercise, from far to near. Take one at a time.

## Read the compile error

trim exists on strings only, and port may be a number.

## Check before you use it

Ask with typeof what kind of value port holds. In the branch where it is a
number, return it as it is; in the other, trim and convert it.
