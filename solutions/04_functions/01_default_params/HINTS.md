Hints for this exercise, from far to near. Take one at a time.

## Look at the call in the test

pageCount(95) passes no page size, so perPage is undefined and 95 /
undefined is NaN. The compiler also refuses the call.

## Give the parameter a default

A parameter can say what it is when left out. Its type is then inferred
from that value, so the annotation can go.
