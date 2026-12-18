Hints for this exercise, from far to near. Take one at a time.

## The odd case

Three topics and one topic work. Try none, and read what the last line of
the function does with topics.length - 1 when the length is 0.

## Why the special case exists

The loop stops one early so the last line can be added without a trailing
newline. That trick is where the bug lives.

## Let something else place the newlines

Number each topic with its position, then put newlines only between the
results. Arrays have a method that walks values with their positions, and
another that joins them with a separator.
