# Predict before you run

Read export.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which function in export.ts do you expect to take the most time, and why?

It is customerName. The name sounds like a quick lookup, but the function
goes through the list of customers from the start until it finds the right
one. With 20,000 customers that is about 10,000 steps on average, for each
of the 30,000 orders. The date formatter and the regular expression do only
a little work per order.

## Roughly what share of the run time do you expect it to take?

More than half. On the machine where this was measured it was about 60% of
the samples, some four times as much as the next function, formatDate. Your
number depends on your machine and changes a little with each run, but
customerName should come first by far.

## Ready? Write yes below once your answers are final.

yes
