# Predict before you run

Read reports.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

An object used as the key of a Map.

## Where in the code?

The #cache Map in ReportService, with a ReportQuery as its key. Every page
load makes a new query object, so get finds nothing, and the slow query runs
again.

## Ready? Write yes below once your answers are final.

yes
