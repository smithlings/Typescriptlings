Hints for this exercise, from far to near. Take one at a time.

## Stage 1: who remembers?

The program is closed between two starts, and each school is at another step. What is the
only thing that a school keeps from one start to the next? Something has to be written there each
time a step has run. A table of your own with one row for each step will do.

## Stage 2: two things that belong together

A step has its own statements, and then you note that it is done. Go through your code line by
line, and let the power fail after each line. Where is the step done without a note, or noted
without being done? 19_databases/05_transactions has the tool, and it works for CREATE TABLE as
well. Where it begins and ends also decides what happens to the steps before.

## Stage 3: how old is the answer?

You ask which steps are done, and then you run one. Put the whole work of the second server
between these two lines. The answer was right when you got it. 19_databases/08_lost_updates had
the same trouble with seats.

## Stage 3: the order of three things

For each step: take the write lock, ask whether this step is done, and only then run it and note
it. A plain BEGIN takes no lock, `BEGIN IMMEDIATE` does. The list of done steps that you read
once, before the loop, is of no use any more. If the step is done already, end the transaction
and go on with the next one.
