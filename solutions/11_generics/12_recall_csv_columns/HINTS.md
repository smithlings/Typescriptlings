Hints for this exercise, from far to near. Take one at a time.

## Headers right, cells wrong

The header line is correct and every cell is "undefined". Both come from
the same fields[i], read in the same loop. What is different about when
each one is read?

## The header is read now, the cell later

header is read while the loop runs. cell is a function, and it reads
fields[i] only when toCsv calls it, after the loop has finished. Which i
does it see then?

## One i, or one per pass

Look at how i is declared. The kind of declaration decides whether every
cell function shares a single i, or each pass of the loop gets its own.
