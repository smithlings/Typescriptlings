Hints for this exercise, from far to near. Take one at a time.

## Type like an operator

Think of what people really type into a config: other units, decimals,
typos, an empty field, a number with no unit. Try each on original.ts.

## What the loop skips

matchAll finds every piece that looks like a number and a unit, anywhere
in the text, and silently skips everything between them.

## Match the whole input

Trim the text first. Then accept only text that is entirely hours, then
minutes, then seconds, each optional, and throw for anything else, including
nothing at all. In a regular expression `^` is the start of the text and `$` its end, and
`(?:, floor (\d+))?` would take the floor in an address, or nothing.
