# Predict before you run

Read the ticket in import.ts, evidence.md and the code, then write your answer
under each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## Two workers share the list. Follow both from meter 1011 to meter 1016. What does each of them know, and when?

Until 1012 each worker takes a meter and moves `next` on at once. Then twelve requests are used up. The first
worker reads that 1013 is next and waits for the new second. `next` still points at 1013, so the other worker reads
the same meter and waits as well. In the new second both move `next` on, by two in all, and both ask for
1013. The next one is 1015, and nobody has ever looked at 1014.

## Where is the cause, and why did it begin on 2 March?

In import.ts, in `worker`: there is an `await` between reading `meters[next]` and `next++` (13_async_control/03 has
the same two steps in one line, and there nothing can come between them). The wait only happens when the limiter is full. With 50 requests a second it never was. With 12 it
is full nearly every second. It goes wrong when both workers are waiting at that moment.

## Everything in evidence.md is true. Which part of it leads nowhere, and how can you tell? Why does the import count 6,000?

The time-outs. They are in the log and look like lost readings, but on 1 March there were five of them and no meter was
missing, and the three from Wednesday have their reading. A longer time-out would change nothing.

The import counts what it saves, and it has saved 6,000 times. 288 of them were a second reading of the same meter,
which replaced the first. That fits the bill of the partner as well.

## Ready? Write yes below once your answers are final.

yes
