Hints for this exercise, from far to near. Take one at a time.

## Where the undefined comes from

Log `Object.keys({ baseUrl, timeoutMs: undefined })`. The key is there.
Spreading an object copies its keys, whatever their values are.

## Missing or undefined

The defaults should apply when the value is undefined, whether or not the
key exists. Look at each setting on its own instead of copying all keys.

## Keep the 0

`||` would also replace 0 and "". Chapter 02 has the operator that only
replaces null and undefined.
