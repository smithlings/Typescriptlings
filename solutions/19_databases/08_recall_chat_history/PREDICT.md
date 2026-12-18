# Predict before you run

Read history.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Numbers above 2^53 do not fit in a JavaScript number. A 64-bit id has to
be read as a bigint and handed on as a string.

## Where in the code?

The two SELECT statements in recentMessages and findMessage. They read the
id column as a plain number, and node:sqlite refuses the large ones.

## Ready? Write yes below once your answers are final.

yes
