Hints for this exercise, from far to near. Take one at a time.

## One request first

Make the first two tests pass and ignore the other eight requests. The second
one fails with a message about a body: read what the comment on `Send` says
about sending a request twice. `request.clone()` makes a copy with a body of its
own, as long as the body of the request has not been used.

## Ten that wait for one

A promise can be awaited by as many as you like, and the work behind it still
happens once. Where would ten calls of `fetch` find the same promise? And who
takes it away again, on a good day and on a bad one?

## The one that comes late

Draw two lines, one for /calendar and one for /xrays, and mark when each is sent,
when each 401 arrives and when the token changes. At the moment of the second 401
the client has everything it needs. How can it tell? Something about the request
must be known that was true when it left.

## Somebody signs in during a renewal

Keep with each renewal the token that it was started for. If the refused token is
still the client's token, wait only for a renewal that was started for this token.
If the one under way is for an older token, start a new one. When a
renewal ends, its token counts only if the client's token is still the one it was
started for. It also clears only itself away, and not a newer renewal.
