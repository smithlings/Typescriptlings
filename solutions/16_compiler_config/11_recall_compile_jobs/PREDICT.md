# Predict before you run

Read jobs.ts and jobs.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Several booleans in a row, where an options object was needed.

## Where in the code?

releaseJob calls tscArgs(..., false, true). The second boolean is `watch`,
and the author meant `incremental`, which is the third. So the release
starts the compiler in watch mode, and that never ends.

## Ready? Write yes below once your answers are final.

yes
