Hints for this exercise, from far to near. Take one at a time.

## Three things are missing

Compare one event of the server with the sample in the header. Then ask what the server does
with the header `Last-Event-ID`, and what `news.listen` returns.

## Coming back

A browser can only send the last id if the events had one. In Hono, `c.req.header("last-event-id")`
reads it: a text, or undefined. Is it a whole number? Then send what `news.after` has, before
you listen for new items. Without an `await` between the two, nothing can happen in between.

## Leaving

`news.listen` returns a function that ends the listening. `start` gets it, and `cancel` needs
it. A variable outside both, but inside the handler, connects them. Outside the handler, all
fans would share it.
