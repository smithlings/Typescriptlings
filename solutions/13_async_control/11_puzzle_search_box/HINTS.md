Hints for this exercise, from far to near. Take one at a time.

## Follow one answer

Take the test with "k" and "le" and write down what happens, line by line. When the
answer to "k" arrives, which line puts it on the page? What does that line know
about the keys that came after it?

## Three moments

A request begins, an answer arrives, and in between the world changes. What could you
write down at the beginning, so that at the end you can tell whether anybody still
waits? Try your idea with "k", "ka", "k". A failure is an answer too.

## Both halves

13_async_control/01 shows how a request is told to stop. That saves the server work,
and the page needs a second look all the same: after the `await`, check that this
request is still the one that the box waits for. An empty box and `close` leave the
box waiting for nothing.
