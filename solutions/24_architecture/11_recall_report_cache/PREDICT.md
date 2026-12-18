# Predict before you run

Read reports.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A Map compares object keys by identity, so two query objects with the
same fields are two different keys.

## Where in the code?

The cache Map in ReportService, keyed by ReportQuery. Every page load
builds a new query object, so get never finds the earlier one.

## Ready? Write yes below once your answers are final.

yes
