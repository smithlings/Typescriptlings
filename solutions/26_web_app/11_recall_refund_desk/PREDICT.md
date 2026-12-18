# Predict before you run

Read refunds.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

Branded types: two ids that are both plain strings can be swapped and the
compiler says nothing.

## Where in the code?

The refund handler passes the customer and the order to book.refund in the
wrong order; CustomerId and OrderId are plain string aliases.

## Ready? Write yes below once your answers are final.

yes
