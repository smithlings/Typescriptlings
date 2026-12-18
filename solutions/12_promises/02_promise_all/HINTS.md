Hints for this exercise, from far to near. Take one at a time.

## When does each request start?

The test records the moment each api call is made and checks that all
three have started before any has answered. Read loadDashboard and note
when the second call is made.

## Calling starts, awaiting waits

Calling api.unread() starts the request. The await on the line before it
means that call is not made until profile has answered.

## Start all three, then wait once

Make the three calls without waiting between them, and wait for all of
their promises together, taking the three results out in order. Promise
has a static method that does exactly that.
