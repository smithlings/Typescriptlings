Hints for this exercise, from far to near. Take one at a time.

## Which test fails?

Counting and blank lines already work. The failure is about what happens
after a FATAL line.

## Count, then stop

After adding the line to the counts, check whether its level is FATAL and
leave the loop if so. Order matters: FATAL itself must be counted.
