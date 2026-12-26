Hints for this exercise, from far to near. Take one at a time.

## Own the clock

Keep a let now variable and pass now: () => now. Every edge in this
exercise is a moment in time you set by assignment.

## Count to the limit, then one more

With limit 2, two calls pass and the third is refused. A test that only
checks the first call cannot see a limiter that lets three through.

## The window edge has two sides

At start + windowMs - 1 the old window is still open, so a full key is
refused. At exactly start + windowMs a new window opens. Test both, and
check that a second key is not refused because the first is full.

## Refusals by class

new RateLimiter with limit 0, and again with windowMs 0, must each throw
a RangeError. Check with assert.throws(() => ..., RangeError).
