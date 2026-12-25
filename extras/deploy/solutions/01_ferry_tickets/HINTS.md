Hints for this exercise, from far to near. Take one at a time.

## Three questions for each setting

What if it is not there? What if it is empty? What if it is something else than you think? Answer them for each of
the three settings and compare with the code. A default is right only where the program can really work with it.

## All at once

A `throw` ends the function, so the second problem is never looked at. Collect the texts in an array and
throw at the end, when there are any.

## What a message may say

It may say the name of the setting and what belongs there. That is enough to repair it. The value that was given can be
anything, also a key. Watch the texts that you did not write: what does the message of an error from
`readFileSync` have in it? Its `code`, such as ENOENT, is safe.
