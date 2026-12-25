# First move: the build that takes 21 minutes

A message from a team that writes software for dentists. Each change is made on a branch, a line of
commits beside the main one, and a push sends new commits of a branch to the shared server. For
every push the build server installs the packages, checks the types, runs the tests and builds the
app. It has six machines, which the teams of the company share. One run needs one machine.

> In spring I pushed, fetched a coffee, and the build was green after four minutes. Now it takes 21 on
> most days. We have twice as many tests as in spring, so it had to come. My idea is to cut the tests
> into four parts and run each part on a machine of its own. It is half a day of work. Would you
> review it when it is done?

The build server shows for each run when it was asked for and when it was finished.

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. Look at the ten slowest tests and find out why they are slow. (half a day)
b. Open one run of today and one of April, and compare what each part of the time went into. (5 minutes)
c. Build the four parts and measure for a day. (a day and a half)
d. Let the compiler count its types, with `tsc --extendedDiagnostics`, and compare with April. (half an hour)
e. List all runs of yesterday on the six machines: who asked for them, for which commit, and how long each took. (20 minutes)

Causes:

1. The packages are downloaded for every run, because the store for them no longer works.
2. One type has become very expensive to check.
3. Some tests wait for real seconds to pass.
4. More people push than six machines can serve.
5. The machines spend most of the day on runs whose result nobody will read.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: if a run takes about 20 minutes, a step is slow; if it takes 5, the rest is waiting, and the list shows for whom
Check: e

## Move 2

Expect:
Check:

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

Cause: 5

## Next time
