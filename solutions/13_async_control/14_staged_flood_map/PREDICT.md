# Predict before you run

Read land.ts and flood.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## You move the model to a worker and give it the map. How many copies of the map are in memory while it computes, and what happens to the other one when the worker changes a field in its own?

Two. A message is copied when it is sent, and so is `workerData`. The worker works on a map of
its own, so the server sees none of its changes. That is why threads in JavaScript do not
get in each other's way: they share no objects. The price is the time for the copy, and memory for a
second map.

## A visitor closes the page while the model computes. A colleague lets the server send the worker the message "stop", and the worker listens for it. When does the worker hear of it?

After the model has finished. The message arrives at once, but it waits in the queue of the
worker. The worker has one thread and one event loop, like the server, and the model does not leave
the loop until it is done. You have only moved the blocked event loop. From outside, `terminate()`
stops it in the middle of a line.

## The model throws in the worker. The server only listens for "message". What happens on the server?

The whole server stops. An error that nobody catches in the worker arrives as the event "error", and
an `EventEmitter` throws when it emits "error" and nobody listens. If there is a listener for it that does
nothing, the promise never settles, and the visitor waits for ever.

## Ready? Write yes below once your answers are final.

yes
