# Predict before you run

Read autosave.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does log hold right after `await submitDraft(log)` resolves, as shipped?

It holds ["queued", "pending"]. "saved" is not in it yet, because the timer
has not fired. `await Promise.resolve()` waits only for a promise that is
already fulfilled, and that does not give timers a turn.

## When does the setTimeout callback run, relative to the line after the await?

It runs after that line. The code after an await goes into the microtask
queue, and Node empties that queue before it looks at its timers. A delay of
0 does not change the order.

## Ready? Write yes below once your answers are final.

yes
