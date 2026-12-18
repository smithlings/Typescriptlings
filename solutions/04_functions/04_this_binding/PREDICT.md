# Predict before you run

Read button.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What happens when dispatch calls button.increment as shipped?

It throws TypeError: Cannot read properties of undefined (reading 'likes'). Called as a bare function, the method's this is undefined (class bodies are strict mode).

## How many likes does the button have afterwards?

0. The first call throws before anything is counted.

## Ready? Write yes below once your answers are final.

yes
