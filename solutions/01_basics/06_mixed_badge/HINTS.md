Hints for this exercise, from far to near. Take one at a time.

## Two earlier exercises, two bugs

The compiler stops at the segmenter, which nobody uses yet, and until that is
solved no test runs. So begin with the name. Then the tests run, and the one
that fails is about the count.

## The name

shorten counts and slices by length. Count and cut by the segments of the
segmenter, as in 05_graphemes.

## The count

parseInt accepts "7 messages" and "2.5". Convert the whole header strictly,
as in 03_parse_numbers, and treat anything else as no count. "0x10" and "1e2"
are junk here, too.
