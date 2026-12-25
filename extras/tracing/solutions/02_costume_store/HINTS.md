Hints for this exercise, from far to near. Take one at a time.

## Draw who names whom

Look at the outline that a test wanted and the one that it got. A span whose parent is missing has fallen out of the
picture. One with a wrong parent took what was in the variable at that moment, and three questions share one variable.

## A place that belongs to one piece of work

18_http_server/10_request_context has the tool for this: a value for one piece of work, and for everything that this
work calls or awaits. OpenTelemetry keeps the active span in such a place. `startActiveSpan` puts a span there for as long
as its function runs. A span that is started meanwhile becomes its child, and nobody has to pass anything on.

## Over the river

That place does not reach into another process. The shop has to write the active context into the headers, and the store
has to make a context from the headers that came. The README of the pack has both calls, in "One trace across
services". Where in the shop is the span of this one question active, and not that of the whole order?

## The store

`startActiveSpan` takes a context before its function, and the parent is looked up in there. Begin with an empty one: the
headers of the request are the only thing that knows the parent.
