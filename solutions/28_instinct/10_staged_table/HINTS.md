Hints for this exercise, from far to near. Take one at a time.

## Two passes

You cannot pad a cell until you know how wide its column gets. Measure
every column first, then build the lines.

## What "wide" means

Stage 2 counts what a reader sees. String length counts UTF-16 code
units; the platform can split a string into graphemes instead.

## Keep the measuring apart

Stage 3 adds a format that needs no padding at all. If measuring and
padding live in their own small functions, the new format is a new
function next to them rather than a flag threaded through the old one.
