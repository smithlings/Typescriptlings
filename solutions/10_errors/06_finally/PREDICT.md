# Predict before you run

Read lock.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, one withLock call's work throws, and the caller catches the error. What does the next withLock call on the same lock do?

It never runs its work. The throw skipped lock.release(), so held is still
true, and acquire() throws "lock is already held". One failure blocks every
later caller, even though the first error was caught and handled.

## Once the lock is released on every way out, does the work still see lock.held as true, or has the cleanup already run?

True. The work runs, and its return value is computed, before the cleanup
runs. A finally block runs after the return expression is evaluated but
before the caller receives the value, so `return work()` inside the try is
safe.

## Ready? Write yes below once your answers are final.

yes
