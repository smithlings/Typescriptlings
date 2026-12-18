Hints for this exercise, from far to near. Take one at a time.

## Who checks the body?

The route casts c.req.json() to Signup. The file already has a function
that checks a value and says what is wrong with it.

## Check at the edge

Hono's validator("json", ...) runs before the handler. Whatever it
returns becomes c.req.valid("json"), and a Response it returns is sent
instead of running the handler.

## Wire it in

Add the validator to the route: run parseSignup, answer a string result
with 400 and { error }, and return the Signup otherwise. In the handler,
read c.req.valid("json") instead of the cast.
