Hints for this exercise, from far to near. Take one at a time.

## The warning arrives after the answer

The read has already returned when the warning is logged. Something
scheduled during the call is still waiting to run.

## The race ends; its timer does not

Promise.race settles with the first promise, but nothing stops the other
one. The timer behind timedOut runs its callback when its time comes, read
or no read.

## Keep the timer so you can stop it

Store what setTimeout returns, and clear it once the race is decided,
however it is decided.
