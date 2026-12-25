# Predict before you run

Read the ticket in job.ts, evidence.md and the code, then write your answer
under each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## Mrs Abel was the first in the list on Sunday, 28 February, and Mrs Gruber one of the last. Follow both through the job. Where do their ways part?

Both are in the same list, and both are found by the same query. For each customer the job calls
`sendTime`, and that looks at the clock. For Mrs Abel it is Sunday, 23:30, and the next
morning is Monday. Each mail takes ten seconds, so after 180 mails half an hour is over. It is Monday
now, and for Mrs Gruber the next morning is Tuesday, the day of her appointment.

## Where is the cause, and which earlier chapters does it come from? Why is it always a Monday?

In job.ts, in the loop, together with rules.ts, where `sendTime` reads the clock itself. "Tonight" is
one moment for the whole job, and the code asks for it again with each mail (24_architecture/03).
The salon is closed on Sunday and Monday, so the list for Tuesday is the longest of the week. More than
180 mails are needed to get past midnight, and only the night to Monday has them, though not every
one: on 21 February the list had 183 appointments, and some of those people want no mail.

## Everything in evidence.md is true. Which part of it leads nowhere, and how can you tell?

The delays of the provider and the three seconds. Twenty minutes make a mail late on Monday and
not a mail on Tuesday, and on 1 March there was no delay but 43 late reminders. The two lines from
the provider settle it: the wrong day was already in the mail that the salon handed over. The
numbers fit as well. In each bad night 180 mails were in time, and what is left between them
and the length of the list, 7, 12 and 8 people, are those who want no mail.

## Ready? Write yes below once your answers are final.

yes
