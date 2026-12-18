# Predict before you run

Read jobs.ts and jobs.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

An options object instead of positional booleans
(04_functions/02_options_object).

## Where in the code?

releaseJob calls tscArgs(..., false, true): the true lands on watch,
not incremental, so the release compile never exits.

## Ready? Write yes below once your answers are final.

yes
