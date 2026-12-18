# Predict before you run

Read export.ts and export.test.ts, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## In the second test the controller aborts while row "b" is being fetched. As shipped, which rows does fetchRow get asked for?

All four: a, b, c and d. abort() only marks the signal as aborted and
fires its "abort" event. It does not stop any running code. exportRows
only hands the signal on to fetchRow, which ignores it, and never looks
at it itself, so the loop carries on.

## As shipped, does exportRows reject?

No. It resolves with all four rows. Nothing throws the abort reason
unless some code checks the signal. Even after the fix, the fetch of row
b that was already running finishes; only the rows after it are skipped.

## Ready? Write yes below once your answers are final.

yes
