# Predict before you run

Read export.ts and export.test.ts, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## In the second test the controller aborts while row "b" is being fetched. As shipped, which rows does fetchRow get asked for?

It is asked for all four: a, b, c and d. abort() marks the signal as aborted
and calls its listeners, but it does not stop any code that is running.
exportRows passes the signal on and never looks at it, so its loop goes on.

## As shipped, does exportRows reject?

No, it resolves with all four rows. Nothing throws until some code looks at
the signal, for example with signal.throwIfAborted(). After the fix, the
fetch of row b may still finish, if it does not look at its own signal. Only
the rows after it are certain to be skipped.

## Ready? Write yes below once your answers are final.

yes
