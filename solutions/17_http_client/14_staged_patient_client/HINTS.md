Hints for this exercise, from far to near. Take one at a time.

## Stage 1: two questions after each failure

May this failure pass? May this request arrive twice? The first question is about the answer, the
second about the request. Try again only if both are a yes.

## Stage 1: the second try fails with "Body is unusable"

The body of a request is a stream, and sending uses it up. `request.clone()` makes a copy that
can be sent, as long as the original has not been.

## Stage 2: a number or a moment

Ask for the number first, with a pattern: `Date.parse("10")` is not NaN, it is a day
in October 2001. For a moment you need the time of the `Clock`, or the wait is wrong by
years in the tests.

## Stage 3: one signal for two reasons

The limit begins once, before the first try. Let the clock sleep that long next to the tries, and
abort a controller of your own after it. `AbortSignal.any` joins that signal with the caller's,
and `new Request(request.clone(), { signal })` is a copy that listens to it. The sleep has to end
too when the answer is there. Give it a second controller for that: if the one that the request
listens to aborts, the caller cannot read the answer.
