Hints for this exercise, from far to near. Take one at a time.

## The work won, and the timer lives on

The first test counts calls to clearTimeout after the work wins, and
finds none. The timer is created, kept in a variable, and never cleared.

## Both outcomes need the cleanup

The race can end with the work's value or with a rejection, either from
the work or from the timeout. The timer should be cleared in every case.

## Wait for the race, then clean up

Wait for the race inside a try, and clear the timer in a block that runs
however the try ends. Returning the race unsettled would clear nothing in
time, as in 12_promises/04_return_await.
