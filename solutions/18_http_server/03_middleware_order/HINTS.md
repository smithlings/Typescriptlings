Hints for this exercise, from far to near. Take one at a time.

## Look at the order of the lines

The route and the two app.use calls are all there. Ask which runs first
for a POST /notes.

## The handler ends the chain

Hono runs what is registered in order. Once the route returns a response,
anything registered after it never runs for that request.

## Safety first

Move the two app.use calls above the route, so they run before every
route registered after them.
