# Predict before you run

Read batcher.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## handleCheckout in the test adds three events with an await between each. How many writes does storage get?

It gets three writes, with one event each. The first add puts the flush into
the microtask queue. The handler then reaches its await, and its next line
goes into the same queue, behind the flush. So the first event is already
sent when the second add comes, and that add starts a new batch.

## Storage rejects a batch. What happens to the add promises in it, and to the process?

The add promises never settle, so a caller that awaits one waits forever.
The code only says what happens when the write succeeds. The rejection of
the write has no handler either. Node reports it as unhandled and, by
default, ends the process.

## Ready? Write yes below once your answers are final.

yes
