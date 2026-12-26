Hints for this exercise, from far to near. Take one at a time.

## Both the check and the cut use length

length and slice count code units. An emoji takes two or more of them, so
the count is too high and the cut can land in the middle.

## The segmenter is already there

graphemes is declared at the top of the file but never used. Collect the
visible characters with it: start with an empty array, declared as
`const chars: string[] = []`, and push each segment in a loop.

## Count and cut that array

Compare the array's length with max, and when it is too long take the
first max - 1 pieces with slice, make them one text again with join(""), and
add the ellipsis.
