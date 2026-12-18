Hints for this exercise, from far to near. Take one at a time.

## Two equal objects

The test stores under one object and reads with another that has the same
fields. To a Map those are different keys.

## Keys compare by identity

Map uses SameValueZero, which for objects means "the same object". Equal
contents do not count. A string with the same characters, though, is the
same key.

## Make the key a value

Build one string from userId and device, with a separator that cannot
appear in either, in both set and get, and key the Map by that.
