Hints for this exercise, from far to near. Take one at a time.

## Count by hand

The gateway is down. How many times does the client call it for one
charge? How many times does the service call the client?

## Where a retry belongs

A retry belongs to one layer: the one that knows which failures are
transient. Here that is the layer that talks to the network.

## One layer only

Let the service make a single call and rely on the retries below it. The
service's own tests do not depend on how often it asks.
