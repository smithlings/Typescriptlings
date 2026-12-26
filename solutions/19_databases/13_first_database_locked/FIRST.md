# First move: database is locked

A message from a colleague who looks after the program of a vet's practice. Three desks enter appointments in their
browsers. For each desk a program runs on the server, and all of them open the same SQLite file, in WAL mode. When a connection finds the
file locked, it tries again for up to five seconds before it gives up (`timeout: 5000`).

> Since last week the desks sometimes cannot save an appointment. The message is "database is locked", about
> ten times a day. They press the button again, and then it is saved. Last week we also got the
> new report: every two seconds a program counts the appointments of each day, and then writes the
> numbers into a table for the screen in the staff room. The writing takes a millisecond. Can you find out what it is?

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. Where the desks catch this error, also write down its number (`errcode`) and how long the failed statement took, and read the list in the evening. (15 minutes of work, a day)
b. Log the start and the end of each transaction in all four programs, and compare the times. (half a day of work, a day)
c. Let the connections try for 30 seconds and not for five. (5 minutes, a day)
d. Switch the report off for a day. (5 minutes, and a day without the numbers)
e. On a copy of the file, run the statements of "save an appointment" one by one by hand, and let a second program write a row after each step. (30 minutes)

Causes:

1. The report writes for so long that the five seconds are not enough.
2. Some connection has no waiting time, so it gives up at the first lock it meets.
3. Saving first reads and then writes in one transaction, and somebody else writes in between.
4. A transaction stays open while its program waits for something else, such as a mail server.
5. The disk of the server has become slow, so every write takes longer.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: the failed statements took five seconds, because somebody holds the lock for long
Check: a

## Move 2

Expect: the write fails when another program has written after the first SELECT
Check: e

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 3

## Next time
