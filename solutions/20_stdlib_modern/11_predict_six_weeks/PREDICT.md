# Predict before you run

Read reminders.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Mr Okafor puts the phone down. On which day does his SMS go out?

Today, before he has put his coat on. A timer keeps its delay in 32 bits, so the longest one is
2,147,483,647 ms, which is 24 days and 20 hours. For a longer delay Node does not wait longer
and does not throw. It sets the delay to 1 ms and prints a `TimeoutOverflowWarning` to the log.
Browsers do much the same, without a warning.

So 24 days worked all summer, and 25 days is a reminder at once.

## The program has run since spring without a complaint. What does that say about Mr Okafor's reminder, and how can you find out today?

Nothing. Until today every wait was two or three weeks, so nobody has ever asked for a longer one.
A program that has worked for months has shown what it does with the values it got, and no others.

To find out, move the clock: `mock.timers` lets six weeks go by in a moment. Or ask for one real
timer with this delay and look at the terminal. The warning is there at once.

A colleague's first repair would be `Math.min(delay, 2 ** 31 - 1)`. Then this SMS goes out after 24
days and 20 hours, more than two weeks too early, and nobody sees it on the day it is made. A long
wait has to be cut into pieces, and after each piece the program asks the clock how much is left. Counting the pieces is not enough: while the
computer sleeps, the timers stand still and the clock goes on, so the SMS is late by all that time.

## The timer is right now. What else can happen to a reminder that has to wait six weeks inside a running program?

The program will be started again long before that, for an update or by a power cut, and every
timer is gone without a word. The timers live in memory only.

So for weeks the reminder belongs in the database, with its time, and a job looks every few
minutes for those that are due. It then has no long timers at all, and this limit cannot bite. A
timer in memory is right for seconds and minutes, where losing it does little harm.

## Ready? Write yes below once your answers are final.

yes
