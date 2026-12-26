# Predict before you run

Read button.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What happens when dispatch calls button.increment as shipped?

It throws "TypeError: Cannot read properties of undefined (reading
'likes')". dispatch calls the function as `handler()`, without an object in
front of it. `this` is decided at the call, so it is undefined inside
increment.

## How many likes does the button have afterwards?

It still has 0 likes. The first of the three calls throws before it counts
anything, and the error ends the loop in dispatch, so there is no second
call.

## Ready? Write yes below once your answers are final.

yes
