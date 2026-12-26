# Predict before you run

Read the ticket in prices.ts, the code and evidence.md, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What do you think is wrong?

The visit of 11:59:58 found nothing in the cache and began to read, and at that time
the price was 899. Its read took 4.7 seconds. In between the owner stored 799 and the
cache was emptied. At 12:00:02.871 the slow read came back with 899 and put it into the cache.
Nothing removes it from there, so it stays until somebody saves again.

## Where in the code?

In cache.ts, in `get`. Between "I do not know this value" and `set` there is an `await`, and
the line after it takes for granted that nothing has happened in the meantime. It is a
check, a wait and an act, as in 19_databases/08_lost_updates, only that the store has the
right price all the time.

## What does the import at noon have to do with it?

It did not touch the sofa. It read 3,112 prices at the same time, so other reads had to wait, and that
makes the gap wide. The gap is there on a quiet day too, only much shorter. This is why it
happens "only when the shop is busy". Moving the import would make the fault rarer and
harder to find.

## A colleague wants to empty the cache before _and_ after the write. What does the visitor see at 12:58?

Still 899. The slow read is not in the cache while it runs, so there is nothing to
delete, no matter how often you try. It puts its value there after both. A
shorter lifetime of the entries only limits how long the wrong price stays.

## Ready? Write yes below once your answers are final.

yes
