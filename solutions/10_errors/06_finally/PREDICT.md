# Predict before you run

Read lock.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, one withLock call's work throws, and the caller catches the error. What does the next withLock call on the same lock do?

It throws "lock is already held" and never runs its work. When the first
work threw, the line with lock.release() was skipped, so `held` is still
true. The caller caught that first error, but the lock stays taken for
everybody who comes later.

## Once the lock is released on every way out, does the work still see lock.held as true, or has the cleanup already run?

The work still sees true. In `try { return work(); } finally { ... }`,
JavaScript runs the work first, then the finally block, and only then does
the caller get the value. So the lock is held for all of the work, and free
when withLock is over.

## Ready? Write yes below once your answers are final.

yes
