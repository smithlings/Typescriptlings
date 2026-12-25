# Predict before you run

Read report.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A field name that is typed as any string.

## Where in the code?

The `column` parameter of worstBy, and the cast below it. "durationMS"
compiles, reads undefined from every row, and `Number(undefined) || 0` makes
that 0. All rows are then equal, so they stay in the order in which they
arrived.

## Ready? Write yes below once your answers are final.

yes
