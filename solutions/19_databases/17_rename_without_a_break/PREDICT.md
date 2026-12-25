# Predict before you run

Read plan.ts and servers.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## In the middle of a roll-out, one server has the old program and one has the new. A member gives her new number at one of them. What can go wrong at the other?

Two things. If a column is missing that the other program names, that one fails with "no such column", and
everybody notices. If both columns are there and each program uses its own, nothing fails, and the other server shows
her old number. So as long as anybody reads a column, everybody has to write it, and
that decides the order of the steps.

## The hall in the next town closes every night at ten. What would its plan be, and what has to be true for that to be the better one?

Stop all servers, make a copy of the file, rename the column with one statement, start the new program. That is two
steps where this hall needs six, and nobody has to write a program for the time in between. It is the better plan when
everybody who uses the table can really be stopped at the same time, when the change is done long before the hall opens, and
when there is time to put the copy back if it goes wrong. Try the statement on a copy of the real data first, to know how long it takes.

## Ready? Write yes below once your answers are final.

yes
