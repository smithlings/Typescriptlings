# Predict before you run

Read client.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A listener that nobody takes off again, on something that lives longer than the listener.

## Where in the code?

In `get`, at `signal?.addEventListener`. Each call adds a function to the caller's signal. The `finally` forgets
the call in `#open`, and leaves the function on the signal.

## Ready? Write yes below once your answers are final.

yes
