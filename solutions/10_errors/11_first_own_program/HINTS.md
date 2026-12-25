Hints for this exercise, from far to near. Take one at a time.

## One thing after the other

Do not begin with the whole program. Let it print the text of the file, then each line, then the amount and the name
of each line, then the sums. You can start it after each step and see whether it is right so far.

## One line

`text.split("\n")` gives the lines, and `line.trim()` takes the spaces off both ends. `line.indexOf(" ")` says where the
first space is, or -1. `line.slice(0, 5)` is the text up to there, and `line.slice(5)` the rest. For the amount, 01_basics/03 has two ways
from a text to a number. One reads "12,50" as 12, and the other takes "1e3" as well. So look at the text first: `/^-?\d+(\.\d\d?)?$/.test(text)`
is true for an amount. It says: maybe a minus, digits, and maybe a dot with one or two digits, from the beginning (`^`) to the end (`$`).

## The sums

07_maps_sets has what you need for one sum for each name, and a `Map` can be turned into a list of pairs with
`[...sums]`. Sort the pairs by the number, as in 05_arrays/02. Count in cents as in 01_basics/04, and turn them into text at the
very end with `toFixed(2)`.

## When something goes wrong

Nothing may be printed before all lines are read. So let one function return the lines to print, and throw an error with
the line number when it cannot. Then one `try` around everything is enough: it prints the lines, and its `catch` writes the
message with `console.error` and sets `process.exitCode`. A missing file throws too, and that message has its name already.
