Hints for this exercise, from far to near. Take one at a time.

## The test with a tick is wrong

Read the 503 case in the doc comment, then the test that claims a 503 is
a NotFoundError. Ask why the runner gave it a tick anyway.

## A promise nobody waits for

assert.rejects returns a promise. A test that does not await it ends
before the check runs, so the failure lands after the test is over and
only the file is marked failed.

## Then cover every case

Await every assert.rejects and name the error each time: the class for a
404, a function that checks the message (and that it is not a
NotFoundError) for other statuses, and err.cause for a network failure.
Record the URL the fake receives for an id like "team/ada".
