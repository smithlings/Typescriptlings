Hints for this exercise, from far to near. Take one at a time.

## Read the compile error first

summary calls toUpperCase on a subject that may be undefined, because the
schema allows every field to be missing in every case.

## One object per channel

The email case has to and subject, both required; the SMS case has phone,
required. Each case fixes channel to one literal.

## Join them on the tag

Replace the single object with zod's discriminated union over "channel",
listing the two objects. summary then compiles as it is.
