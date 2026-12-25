# Before you change it

Read courses.ts, write your answer under the question and save. The runner does
not run the tests until the question has an answer. It keeps your first answer,
so that you can compare it later.

## What else could go wrong with this change?

The obvious change reads the list, counts, and adds the name if there is room. Between
the count and the name there is an `await`, and while one booking waits there, others
run. Two people can both count eleven names and both get the last place. Node runs one
piece of your code at a time, but it changes to another piece at every `await`. What you
knew before it may be out of date after it.

The other half is the failure. Whoever holds a place for somebody has to let go of it when
the booking fails, or the course is full with eleven names.

If you thought of two people at the same moment before a test told you, that is what this
exercise is for. The letter of the school did not say it either.

## Ready? Write yes below once your answers are final.

yes
