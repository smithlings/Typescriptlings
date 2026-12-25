Hints for this exercise, from far to near. Take one at a time.

## Who reads which column?

The message names a step, who wrote and who read. Write down for each moment which programs are at work,
which column each of them reads, and which ones it writes. As long as somebody reads a column,
who has to write it?

## A program for the time in between

With only the old and the new program there is no way across: neither knows the other's column. You
need programs that run for a while and are then replaced. What does such a program write? And can it already
read the new column, while old rows have nothing in it?

## Copying the old rows

Copy when nobody is left who writes only `fax`, or new holes appear behind you. Which rows
still need it? Not only those where `mobile` is empty. During the roll-out both programs worked on the same
member, and the old one changed `fax` alone. And some members have no number at all.
19_databases/03 has the comparison that works for NULL as well.

## The steps

Add `mobile`. Roll out a program that writes both and reads `fax`. Copy, with a `repeat` whose
`WHERE id IN (SELECT ... LIMIT 100)` finds the rows where the two columns differ (`IS NOT`). Roll out a program that
writes both and reads `mobile`. Roll out the new program, which knows only `mobile`. Now
nobody names `fax`, and it can go.
