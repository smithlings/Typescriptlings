# Predict before you run

Read checks.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Cancellation with an AbortSignal: check it between steps and pass it on.

## Where in the code?

runChecks looks at the signal once before the loop, never between checks,
and does not hand it to execFile, so a running child is not killed.

## Ready? Write yes below once your answers are final.

yes
