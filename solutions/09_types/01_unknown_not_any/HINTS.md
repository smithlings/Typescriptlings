Hints for this exercise, from far to near. Take one at a time.

## Look at the parameter type

reported is any, so whatever it holds is accepted as the number the
function returns.

## unknown makes you check

Change the parameter to unknown. The return line stops compiling, which
shows exactly what was never checked.

## Narrow to a finite number

Return the value only when typeof says number and Number.isFinite agrees,
and 0 otherwise.
