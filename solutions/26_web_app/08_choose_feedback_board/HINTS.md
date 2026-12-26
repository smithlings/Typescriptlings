Hints for this exercise, from far to near. Take one at a time.

## Where does the time come from?

The list test passes: the store is the one handed in. Look at the line
that stamps a new message and ask which clock it reads.

## A dependency that is passed in but not used

createApp receives a clock, and the handler reads the machine's clock
instead. Production would look fine; a test, or a replay of yesterday's
data, cannot control it.

## Use what you were given

Stamp the message with the clock that came in through createApp's
argument.
