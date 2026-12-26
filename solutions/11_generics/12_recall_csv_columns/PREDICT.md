# Predict before you run

Read csv.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A loop counter made with `var`, shared by all the functions made in the
loop.

## Where in the code?

The `for (var i ...)` loop in columns. Each cell function reads fields[i]
only when toCsv calls it, and by then i is fields.length. There is no such
field, so every cell is "undefined".

## Ready? Write yes below once your answers are final.

yes
