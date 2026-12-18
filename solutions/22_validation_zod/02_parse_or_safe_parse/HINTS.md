Hints for this exercise, from far to near. Take one at a time.

## Which function throws for a client?

loadSettings is meant to throw. postComment is not, but it calls the same
method loadSettings does.

## The non-throwing call returns a result

safeParse returns an object with success, and then either data or error.
Branch on success.

## Say what is wrong

On failure, answer 400 with a body that includes the error, for example
zod's prettified text of it. On success, answer 201 with the parsed data,
which is trimmed.
