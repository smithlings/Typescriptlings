# Predict before you run

Read slots.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A resource that is given back only when the work succeeds.

## Where in the code?

In withSlot, slots.give() is on the line after `await work()`. When an
upload rejects, that line is skipped, and its slot stays taken. After as
many failures as there are slots, every later upload waits forever.

## Ready? Write yes below once your answers are final.

yes
