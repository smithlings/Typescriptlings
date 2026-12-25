Hints for this exercise, from far to near. Take one at a time.

## Pair up the lines

Each "reading" in the log has a "200" that belongs to it. Subtract the duration to find out
which. Which visits began before the change and ended after it?

## What did that visitor bring along?

Follow one of them through `get`. What does the `await` give back, from which moment is that
value, and what is done with it?

## The one who loads cannot know, but can ask

While it waits, somebody may call `forget`. At that moment the value is not in the map, so
the call leaves no trace. What would `forget` have to leave behind, so that a load that comes
back can tell that it is too late? Then check that with two changes and three loads. A mark that
is set and removed again fails there. A number for each key, in a second `Map`, that only goes up does not.
