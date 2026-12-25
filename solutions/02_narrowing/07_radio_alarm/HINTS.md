Hints for this exercise, from far to near. Take one at a time.

## Count the assignments

Read `settings.volume = settings.volume ?? 5` for a radio whose volume is 7. Which value
does the right side give, and what does the line then do with it?

## An operator that may do nothing

`a ||= b` is not short for `a = a || b`. It looks at `a` first, and if it keeps `a`, it
assigns nothing at all. It has two relatives, one for each of the other operators that
may skip their right side.

## Which values count as missing?

Go through the comments in `Settings`. A volume of 0, an empty station and a snooze time
at midnight are all falsy, and all three are there. The question is about undefined only.
