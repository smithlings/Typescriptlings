# Predict before you run

Read visits.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## A timer is set to 5 ms, and then this report starts, which needs 4 seconds. The loop has an `await` every 1000 entries. At which of them does the timer fire, as shipped?

At none of them. It fires after the report, about 4 seconds late. Node looks
at its timers only when no other code is waiting to run, and this loop never
gives it that chance. The 4 seconds depend on the machine, the order does
not.

## While the loop runs, a timer runs out and another promise is fulfilled. Which of the two callbacks runs before the loop ends?

Only the callback of the promise. The promise in the loop is already
fulfilled, so the loop goes on from the microtask queue, together with the
other promise callbacks. Node empties that queue before it does anything
else. The timer has to wait for that, and so does an abort that comes from a
timer or a socket.

## Ready? Write yes below once your answers are final.

yes
