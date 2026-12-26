Hints for this exercise, from far to near. Take one at a time.

## Which call throws?

The bad bodies never reach a return statement: the first line of
createUser throws for them.

## Calling the type does not throw

Call CreateUser like a function. The result is either the data or an
ArkErrors, and `instanceof type.errors` tells you which.

## Shape the issues for the client

For the error case, return status 400 with an errors list made from the
issues: each path joined into a string, and each message.
