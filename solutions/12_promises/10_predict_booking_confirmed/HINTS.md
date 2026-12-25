Hints for this exercise, from far to near. Take one at a time.

## Follow the SMS

Look at the line with `sms.send` and ask what the program knows at the moment when it calls it. What does it still not know?

## What a rejection stops

`await Promise.all([...])` gets a list of promises. The calls that made them have already happened. So a rejection can end your waiting, but nothing that is on its way.

## Can it be undone?

Sort the steps: one can be undone, two cannot. A step that cannot be undone has to wait until everything it depends on is certain. And when a later step fails, the one that can be undone needs it.
