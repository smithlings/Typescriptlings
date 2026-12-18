# Predict before you run

Read batcher.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## handleCheckout in the test adds three events with an await between each. How many writes does storage get?

Three, one event each. The flush is a microtask, and it is queued before
the handler's continuation, so it runs first every time.

## Storage rejects a batch. What happens to the add promises in it, and to the process?

They never settle: only success is wired to them. The write's rejection has
no handler, so Node reports it as unhandled and, by default, exits.

## Ready? Write yes below once your answers are final.

yes
