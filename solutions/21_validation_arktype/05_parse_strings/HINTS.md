Hints for this exercise, from far to near. Take one at a time.

## The types say string, the settings say number

e.PORT and e.DEBUG are strings, so the returned Settings hold a string
port and a string debug flag. The compiler already says so.

## Convert in the definition

A keyword ending in .parse turns the string into a value, and .to() checks
the result. A whole number has one, and so does a boolean.

## A morph with a default

PORT becomes a type built from the integer parse keyword, piped to a
range from 1 to 65535. The method .default() at the end gives it a default,
written as the string the environment would hold. DEBUG's optional value
uses `string.boolean.parse`.
