Hints for this exercise, from far to near. Take one at a time.

## What is wrong with each one alone?

Nothing. Write the statements of both pupils under each other in an order in which they can run, with
both SELECTs first. Each SELECT is right. What you need is a promise about the two together: the
result has to be one that is possible when they run one after another. The section "Isolation" in the README
says at which level Postgres gives that promise, and what it asks of you.

## Postgres keeps the promise by saying no

At the level serializable, one of the two transactions ends with 40001. That can happen at any statement and
at the COMMIT. What it has read is old by then, so it is no use to send the last statement again. Which part of
the code has to run again?

## The loop

`BEGIN ISOLATION LEVEL SERIALIZABLE` asks for the level. Around the whole of `tryToBook` goes a loop: it is over
when there is no error, or one that is not 40001 or 40P01. Otherwise it waits for a moment and tries again.
`setTimeout` from `node:timers/promises` takes the signal, so the pause ends as soon as the signal aborts.
