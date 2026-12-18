# Predict before you run

Read export.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which function in export.ts do you expect to take the most time, and why?

customerName. It looks like a plain lookup, but it scans every customer for
every order: 30,000 orders times up to 20,000 customers. The regex and the
date formatter run once per field and are cheap next to that.

## Roughly what share of the run time do you expect it to take?

Most of it: about two thirds of the samples on the machine this was written
on, several times more than the next function.

## Ready? Write yes below once your answers are final.

yes
