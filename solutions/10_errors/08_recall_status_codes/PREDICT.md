# Predict before you run

Read respond.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A missing key (07_maps_sets/02_missing_keys). Map.get gives undefined for a
code the table does not have, and the non-null assertion hid that.

## Where in the code?

The statusByCode.get(err.code)! line in toResponse. An unknown code becomes
status undefined instead of falling through to the logged 500.

## Ready? Write yes below once your answers are final.

yes
