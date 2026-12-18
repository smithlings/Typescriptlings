# Predict before you run

Read autosave.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does log hold right after `await submitDraft(log)` resolves, as shipped?

["queued", "pending"]. "saved" is not there yet at all.

## When does the setTimeout callback run, relative to the line after the await?

After it. The code after the await is a microtask and runs as soon as the
current code ends; the timer is a task and waits until all microtasks are done.

## Ready? Write yes below once your answers are final.

yes
