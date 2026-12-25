# Predict before you run

Read alarms.ts and plans.txt, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## In each of the two plans, how many rows did Postgres read, and how many of them are on the page?

Plan 1 read all 200,000 rows of the table: 67 are on the page, and 199,933 were removed by the filter. Plan 2
read 199,982 rows, 22 and 199,960, for a page with 20. The line "Rows Removed by Filter" says so in both plans.

## Plan 1 does not use the index alarms_freezer. Plan 2 uses alarms_raised, and it is not faster. Why, in both cases?

Plan 1: the index holds the numbers of the freezers in order. The query asks for `freezer::text`, a text that
is made from the number, and Postgres cannot look that up. So it makes 200,000 texts and compares them. The cast
is there because ids are texts in JavaScript, and it is not needed: pg sends every value as text,
and Postgres turns $1 into the type of the column that it is compared with.

Plan 2: the index is used only for the order, not to find the open alarms. Postgres starts with the oldest alarm
and throws away every one that has been handled, and those are nearly all of them. So "Index Scan" does not
mean quick. The rows that were removed tell you.

Without the cast, and with an index that has only the open alarms in it, the same computer read 67 rows for the freezer
and 20 for the open alarms. That took 0.18 and 0.04 milliseconds, not 60 and 64. The new index took 16 kB, where the one
on all alarms has 4 MB. An index is still not free, because new alarms have to go into it. For a
table with a few thousand rows, reading all of them is quick enough, and you would leave it as it is.

## Ready? Write yes below once your answers are final.

yes
