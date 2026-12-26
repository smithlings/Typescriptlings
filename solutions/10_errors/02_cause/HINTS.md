Hints for this exercise, from far to near. Take one at a time.

## Compare the message and the cause

The test checks two things on the thrown error: a message that names the
path, and a cause that is the original read error. The shipped code gets
both wrong.

## The catch drops what it caught

The catch block has no variable, so the ENOENT error is gone by the time
the new error is made. Give it a name first.

## The Error constructor takes a second argument

new Error accepts an options object as well as the message. One of its
fields keeps the original error attached: `new Error(message, { cause: err })`. The message should be "load
template " followed by the path, with no "failed to".
