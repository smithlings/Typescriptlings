# Predict before you run

Read checks.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

An AbortSignal that is not looked at during the work and not passed on.

## Where in the code?

runChecks looks at the signal once, before the loop. It does not look again
between two checks, so the next one starts after an abort. It does not give
the signal to execFile either, so the check that is running goes on.

## Ready? Write yes below once your answers are final.

yes
