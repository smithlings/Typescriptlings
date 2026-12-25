# Key

## a

cost: half a day
The slowest test takes 1.4 seconds, since it starts a database. The ten together take 9 seconds. Two
of them wait for a timer of half a second. You repair both, and the test step is a second shorter.

## b

cost: 5 minutes
The two runs next to each other, in minutes:

                       April    today
    waits for machine   0:05    16:25
    install             0:25     0:28
    type check          0:50     1:02
    tests               1:35     2:10
    build               0:55     0:57
    together            3:50    21:02

## c

cost: a day and a half
The test step takes 50 seconds instead of 2:10, and every run needs four machines at once. On the
next day a build takes 34 minutes, and the other teams ask what has happened.

## d

cost: half an hour
The compiler counts 310,000 types; in April it was 260,000. The check takes 1:02. No single file
stands out.

## e

cost: 20 minutes
612 runs yesterday, each of about five minutes. Three groups:

    asked for by                              runs   minutes
    people, for the newest commit of a branch  121       560
    people, for a commit that already had
      a newer one when the run began           203       930
    the program that offers new versions of
      packages, for 36 open branches           288     1,330

From 9 until shortly before 17 o'clock all six machines were busy without a pause. The program for the packages
brings all 36 branches up to date again each time somebody merges. It was switched on in May. Of its
branches one was merged last month.

## cause 1

verdict: wrong
A lost store for packages is a common reason for slow builds, and it often breaks without anybody
noticing. Which step would then be longer, and by how much?

## cause 2

verdict: wrong
It can happen from one day to the next, as in 04_slow_check. Then the time is in one step, on every
machine, and also on your laptop. How long does `tsc` take there?

## cause 3

verdict: wrong
Tests that sleep add up, and the number of tests has doubled. If that were it, a run on your laptop
would be slow as well. How long are the tests, and how long is everything else?

## cause 4

verdict: wrong
Six machines could be too few, and more of them would help for a while. Before you order any, ask
what the six are doing. How many of the runs did a person wait for?

## cause 5

verdict: right
Of 2,820 minutes yesterday, 560 went to a result that somebody read. The other runs were for commits
that had been replaced before the run began, and for branches that nobody opens.

Two settings end it. A new push stops the older runs of the same branch. In GitHub Actions that is
`concurrency` with `cancel-in-progress`. The program for the packages opens five branches at most,
and works at night. No step gets faster, and the wait is gone.

The coffee was no longer enough because of a queue, and a queue does not grow evenly. Up to a point
more runs change nothing, and just before the machines are full the waiting time shoots up. That is
why "we have more tests" sounded right and explained 35 seconds out of 17 minutes.

## order

moves: e
cue: unbounded-fan-out
"The build takes 21 minutes" is one number with several parts, and the plan to split the tests takes
for granted which part has grown. The list of all runs answers that on the way: a run takes about
five minutes, so 16 of the 21 are no step at all. With that, causes 1 to 3 are gone, and with them
the reason for checks a and d.

If you took b first, you did not waste anything. It costs five minutes, shows the same 16 minutes and
tells you that e is worth its twenty. You need that when you have no idea yet where to look. On its
own it cannot tell cause 4 from cause 5.

A queue has two sides, how many come and how many can be served. The list of runs shows both, and it
also shows who comes. Four times as many jobs into a full queue is the one thing that is sure to
make it worse, and that was the plan. Had the tests taken the 16 minutes, check a would have been
the next move.
