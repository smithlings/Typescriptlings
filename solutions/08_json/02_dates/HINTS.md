Hints for this exercise, from far to near. Take one at a time.

## What came back?

The test says startsAt is not a Date after the round trip. Look at what
JSON.stringify wrote for it, and what JSON.parse can make of that.

## The cast checks nothing

`as Booking` tells the compiler the value is a Booking. At runtime nothing
happens: the string stays a string.

## Convert and check

Read the parsed startsAt as a string, build a Date from it, and throw an
error mentioning invalid startsAt when its time is NaN.
