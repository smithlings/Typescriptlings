Hints for this exercise, from far to near. Take one at a time.

## What happens to the request in flight?

The test holds a checkout open while shutdown runs, and the checkout is
cut off. One line of shutdown does that.

## Three ways to let go

close stops new connections. Of the other two methods, one ends every
connection, mid-request or not; the other only ends connections that are
idle, such as keep-alive sockets waiting for a next request.

## Only the idle ones

Replace the call that ends every connection with `closeIdleConnections`,
which ends only idle ones. Keep closeAllConnections for a forced stage after
a deadline.
