# Predict before you run

Read routes.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does a server have to know before it may ask? Which of these facts can change between looking and asking?

Are there tours already? Is a call running, and since when? All of it can change at any time, because two other servers do the
same. A program that looks first and writes afterwards can be too late by one statement. So looking and
taking the job have to be one step: one statement with a condition, or a transaction that locks the file from the beginning.

## Your first idea: what happens to it when a server dies in the middle, and what when it was only slow?

My first idea was a row "server A is doing it" that is deleted at the end. If A dies, the row stays, and there are no tours at all. So
the row needs an end: ten minutes. But then a slow server is still working when the next one has begun. A
lock with an end does not stop anybody. It only tells the others that they may start, so there can be two calls,
and the last step has to be safe on its own: write the tours only if there are none.

## A server was not dead but slow: its `ask` ends after eleven minutes, once with tours and once with an error. What may it still do in each case?

Another call may have begun after ten minutes. With tours, the late server may only save them if there are none yet. With an error
it is harder, because the other call may even be one of this same server: each server calls `run` every minute. So
"I have failed" must not clear the row of the night, and not the row with the name of this server either. It may only end the
call that failed. For that, each call needs a number of its own.

## Ready? Write yes below once your answers are final.

yes
