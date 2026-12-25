Hints for this exercise, from far to near. Take one at a time.

## Two equal objects

The test stores under one object and reads with another that has the same
fields. To a Map those are different keys.

## Keys compare by identity

Map uses SameValueZero, which for objects means "the same object". Equal
contents do not count. A string with the same characters, though, is the
same key.

## Make the key a value

Build one string from userId and device, in both set and get, and key the
Map by that. Then ask which two different pairs give the same string. Any
separator you pick can also appear in an id.

## Mark where each part ends

`JSON.stringify(["a", "b"])` gives the text `["a","b"]`, and a quote inside an
id is marked too. A Map of Maps, one level per field, needs no string at all.
