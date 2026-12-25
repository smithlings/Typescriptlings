Hints for this exercise, from far to near. Take one at a time.

## What did the server receive?

Compare the received body and content-type in the failing test with what
the test expects.

## fetch does not serialise

A body must be a string or bytes. An object becomes "[object Object]",
and the cast only hid that from the compiler.

## Serialise it and say so

Turn the issue into JSON text yourself, and add a content-type header next
to the authorization header. Its value for JSON is `application/json`. Then
ask of the export file which of the two steps it still needs.
