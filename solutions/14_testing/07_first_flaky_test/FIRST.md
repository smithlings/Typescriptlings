# First move: one test, about once in twenty runs

A message from a colleague who works on the booking system of a ski hire. The project has 24
test files, and the build server runs them with `node --test` for every change, about forty times
a day.

> The test "a week with three bookings" in `calendar.test.ts` fails about once in twenty
> builds. It says: expected 3 bookings, got 5. I press "run again", and it is green. It started
> about two weeks ago. On my laptop I have tried all morning, and it never failed. Last night
> it held up a release for an hour. Can you find out what it is?

The test saves three bookings with fixed dates, reads the calendar of that week, and counts.
You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. On the build server, at night, run this one test 200 times while a second program keeps the processors as busy as a build does, and then a whole build 200 times. (15 minutes of work, results in the morning)
b. On the laptop, do what the colleague did 60 times more: 20 times each in the time zone of the laptop, of the build server and of New York. (10 minutes)
c. Let the build server try a failed test up to three times before it calls the build red. (5 minutes)
d. List the test files that are new or were changed in the last month, with the dates. (5 minutes)
e. Let every test file print the time when it starts and when it ends, and compare the builds where the test failed with those where it passed. (half an hour of work, a day until it has failed twice)

Causes:

1. The test asks the real clock for the date, and some runs meet an unlucky moment.
2. Another test file ends before this one starts, and leaves two bookings behind.
3. Another test file writes to the same file on the disk while this test runs.
4. The build server has another time zone, and two bookings of the next week slip into this one.
5. The booking code has a race: two bookings saved at once are sometimes both saved twice.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: if the test fails without the other files too, the reason is in the test or in the code it calls; if not, it needs company
Check: a

## Move 2

Expect: in the red builds, one certain file runs at the same time as the calendar, or always just before it
Check: e

## Move 3

Expect: one of the two files that were running is about two weeks old
Check: d

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 3

## Next time
