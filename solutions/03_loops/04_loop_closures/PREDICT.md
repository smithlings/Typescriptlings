# Predict before you run

Read handlers.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## `makeSteps(["build", "test"])` returns two functions, and only then does somebody call the first one. What does it return, as shipped?

It returns "step 3: undefined", and so does the second one. Both use the same
`i`. The loop stops when `i` is 2, and the functions are called after that, so
they read 2: the step is 2 + 1, and `names[2]` does not exist.

## Ready? Write yes below once your answers are final.

yes
