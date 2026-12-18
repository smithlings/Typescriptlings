# Predict before you run

Read orders.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Arrays are passed by reference: `const lines = order.lines` is a second
name for the caller's array, not a copy.

## Where in the code?

The push of the shipping line at the top of saveOrder. It adds the line to
the caller's order, so the next save counts it and adds another.

## Ready? Write yes below once your answers are final.

yes
