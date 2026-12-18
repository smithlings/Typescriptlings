Hints for this exercise, from far to near. Take one at a time.

## Nothing checks the body

The handler reads the JSON and casts it. An empty title and an admin key
both reach the todo list.

## Check before the handler runs

validator and Body are imported and unused. A validator for "json" runs
before the handler, and whatever it returns becomes the handler's typed
body; a Response it returns is sent instead.

## Answer 400 from the validator

In the validator, call Body on the value. For an ArkErrors, return a 400
with errors built from its issues (path joined, message). In the handler,
read the body with c.req.valid("json") instead of the cast.
