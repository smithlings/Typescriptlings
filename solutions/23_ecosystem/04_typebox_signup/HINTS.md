Hints for this exercise, from far to near. Take one at a time.

## Who knows this word?

Give `readSignup` the phone number "no idea" and look at the result. Then change the format in the
schema to "banana" and do it again.

## Only the rules that are there

JSON Schema has a fixed list of formats, such as "email" and "uri", and "phone" is not one of them.
A format that nobody knows is no rule, and there is no error. It is the same with keys: a schema
that says nothing about other keys lets them through.

## The rules to write

A text can have a `pattern`, a regular expression written as a string. It may match anywhere in the
text, so start it with `^` and end it with `$`. In a string a backslash has to be doubled: `"\\+"`
is a plus sign, `?` after it means "or nothing", and `[0-9]{2,4}` is two to four digits.
`Type.Object` takes a second argument with rules for the whole object, and
`additionalProperties: false` is the one for other keys. For the type, the header shows how to take
it from a schema.
