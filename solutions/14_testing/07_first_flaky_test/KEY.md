# Key

## a

cost: 15 minutes of work, results in the morning
The test by itself, on busy processors, passed 200 times out of 200.
The whole build: 11 of the 200 runs were red. It was this test each time, with the same
message: expected 3 bookings, got 5. The red runs are spread over the whole night.

So a busy machine is not enough, and the test needs one of the other files to fail. The runs do
not say which one, or what it does.

## b

cost: 10 minutes
All 60 runs are green. The command that the colleague used all morning turns out to be
`node --test calendar.test.ts`.

It has never failed there, so 60 more green runs tell you little about the build server. The
command is worth more than the runs: the other 23 files have never been part of it.

## c

cost: 5 minutes
Every build is green from now on. In the next month the second try is needed 43 times, and
nobody looks. You know no more than before. If the two extra bookings can also happen to a
customer, you will hear it from the customer.

## d

cost: 5 minutes
Three files. `login.test.ts` was changed 25 days ago, `export.test.ts` is 15 days old, and
`stock.test.ts` is new since last Thursday. The calendar and its test are not on the list.

A date that fits is a reason to look and no proof: much else has changed in two weeks. It counts for
more once you know that the test needs company, and which files that company was.

## e

cost: half an hour of work, a day until it has failed twice
Two red builds and 38 green ones by the next afternoon. Node runs several test files at the same
time, each in a process of its own, and the order in which they finish differs from build to build.
In both red builds, `export.test.ts` and `prices.test.ts` started while `calendar.test.ts` was still
running, and no file ended just before it. In the green builds the calendar often has company
too: `prices.test.ts` ran beside it in 30 of them, and `export.test.ts` in 14.

## cause 1

verdict: wrong
A test that depends on the clock fails at certain moments, whoever runs beside it. The bookings
in this one have fixed dates. When would you expect the failures, and would the test need
other tests around it to fail?

## cause 2

verdict: wrong
Leftovers are the first thing to suspect when tests disturb each other, and they are very common in
databases that nobody empties. But they lie there until somebody removes them, so the next build
would find them too, and "run again" would not help. Which files had ended when this one started,
and which ones were still running?

## cause 3

verdict: right
`export.test.ts` and `calendar.test.ts` save their bookings to `bookings.json` in the folder for temporary files. That name
was fine for years, while one test file used it. Two weeks ago `export.test.ts` arrived with the same
line, copied from the calendar. Mostly the two miss each other. About once in twenty builds the export saves its five
bookings between the moment when the calendar saves and the moment when it reads, and the calendar
counts five.

The repair is a folder for each test, made with `mkdtemp`, and not a rule about which file may run
when. In real projects the shared thing is as often a database, a port or an account at a
test service, and there the message is seldom as clear as a wrong number.

## cause 4

verdict: wrong
A time zone is the same in every run. It can make a test fail always, or on certain
days of the year, but the dates here are fixed too. What is different between two runs of the same
code on the same server, an hour apart?

## cause 5

verdict: wrong
This is the cause to be afraid of, because customers would meet it too. The test calls
the same code whether it runs alone or in company. How often would a race
inside it show in many runs of the test alone?

## order

moves: a, e, d
cue: shared-mutation
Five causes, and one question halves them: does the test fail without the other files? With one
failure in twenty, 200 green runs are no luck, so the clock and the time zone are as good
as out. The second program matters for the race in the code: a race shows on a busy machine, and
200 runs on an idle one would have said nothing about it. Two causes are left, and
the times separate them: the other file was still running. The dates then choose between the two
that were. Asking for the dates first is cheap and no mistake, but three names mean little
before you know that the test needs company.

Repeat it where it fails. Check b looks like the same idea, but only this one file takes part.
Check c is the one that teams choose most often, and it turns a question into a habit.

Had the message said "always between 23:00 and midnight", the clock and the time zone would be
the first suspects, and one run with another time zone would be worth more than a night of repeats.
