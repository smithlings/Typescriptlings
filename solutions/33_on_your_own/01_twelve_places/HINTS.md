Hints for this exercise, from far to near. Take one at a time.

## Where is the number?

The store knows who is on the list, also from before your program started. Ask it with `names`
before you add somebody, and return the text for a full course when there are twelve or more.

## What does the promise cover?

The first promise says never. Go through `book` line by line and stop at each `await`. What can
another call of `book` do while this one waits there? Is what you knew before that line still true
after it?

## Two ways to keep it

Looking and adding have to be one step for everybody else. One way is a queue: the bookings for
a course run one after the other. The other is to hold the place: raise a number of your own
right after you looked at it, with no `await` in between, and then add the name. In that case, ask
the store for the names once per course and count on from there. A list that you asked for earlier
may be old when it arrives.

## The queue, and what happens after a failure

Keep one promise for each course in a `Map`: the end of its last booking. A new booking is
`before.then(() => ...)`, and it takes the place of `before` in the map. If a booking rejects,
everything that waits for it rejects as well. So put a version into the map that has a `catch`,
and return the one without it to the caller. If you remove an entry from the map, first check
that it is still yours. Somebody may be waiting behind you. If you hold a place instead, lower the number
again when the store fails, and throw the error on.
