# Predict before you run

Read table.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## You cannot see the programs that use this library. Which part of what `table` returns could one of them rely on?

All of it. Some compare the text with a stored one in a test, some search it with `grep`, and one
takes it apart at the two spaces. So even a space more at the end of a line is a change that breaks
something. That is why the tests of stage 1 stay, letter by letter.

## People will have wishes, and somebody proposes `table(rows, true)` for the first one. What will the call look like after the third wish?

`table(rows, true, undefined, true)`. Nobody can read it, and every new wish needs a place at the
end. Options in an object have a name, can be left out, and a new one changes no old call.

Inside there is the same question once more. If each wish is an `if` where the widths are counted
and another one where the lines are built, the third wish has many places to go to. What
helps is one description of a column: a heading, how to get the text of a row, and which edge.

## Ready? Write yes below once your answers are final.

yes
