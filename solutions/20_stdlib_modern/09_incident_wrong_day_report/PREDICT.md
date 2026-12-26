# Predict before you run

Read the ticket in report.ts, evidence.md and the code, then write your answer
under each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## Take the first car of the queue, with 52.10 litres. Follow it through the files. Which line of the report gets its litres, and which tanks did they come from?

The car stands in Berlin at 00:00:41 on 1 July. The pump writes 22:00:41Z on 30 June,
which is the same moment in UTC. pumps.ts makes a `Date` of it and changes nothing.
In days.ts, `toISOString` writes the moment in UTC again, and `slice` takes the day
from that: 30 June. The tanks were read at midnight by the clock in the shop, so there
the litres belong to 1 July. In summer, everything sold between midnight and two
o'clock is one day too early.

## Where is the cause, and what would have to be known at that place? Which earlier chapters does it come from?

In days.ts, where the day is cut out of the UTC text. A moment has no day of its own.
It gets one at a place, so the line has to know the time zone of the station, which is
in stations.ts already (20_stdlib_modern/04). Adding two hours is right in Berlin in
summer only. In winter it is one hour, and Porto is an hour behind Berlin all year.

## Everything in evidence.md is true. Which part of it leads nowhere, how can you tell, and why does nobody in Dresden complain?

The new pumps. They stand at the right stations, but they measure well, their clocks
are right, and no sale is lost. Besides, a pump that measures wrong does not give back on
Wednesday what it took on Tuesday, and here the two differences nearly cancel out. Dresden has the
same fault in its report and no customers between 22:00 and 05:00, so nothing can
land on the wrong day. In Berlin it has been wrong since 1 June, by five or six cars each night
that came and went. It took the queue to make it visible.

## Ready? Write yes below once your answers are final.

yes
