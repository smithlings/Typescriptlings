Hints for this exercise, from far to near. Take one at a time.

## Stage 1: two passes

You cannot pad a cell until you know how wide its column gets. Measure
every column first, then build the lines.

## Stage 2: what "wide" means

Stage 2 counts what a reader sees. String length counts UTF-16 code
units; `Intl.Segmenter` splits a text into graphemes instead, as in
01_basics/05_graphemes. `padEnd` counts code units as well, so add the
missing spaces yourself, with `repeat`.

## Stage 3: keep the measuring apart

Stage 3 adds a format that needs no padding at all. If measuring and
padding live in their own small functions, the new format is a new
function next to them rather than a flag threaded through the old one.
