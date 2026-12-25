Hints for this exercise, from far to near. Take one at a time.

## One promise at a time

The tests stand in a useful order: first the event that comes twice, then the one
that comes late, then the one that comes too early. For the first you need to
remember something about every event that was here. You did that for requests in
18_http_server/09. The server restarts, so think about where you remember it.

## What decides the status

Write the events of each example on cards and put them into a bag. Take the cards
"paid" and "refunded": can you say what the page shows without knowing which card
went in first? Do the same with "paid" and "failed", then try to say your rule in
one sentence without the words "then" and "last".

## Too early

Which table does an event need when it arrives, and which one only when somebody
opens the page? A row in one table can wait for a row in another, as long as
nothing forces them to come together.

## Halfway

The last test lets the first write fail, then the second, and so on. Count the
writes of one `receive`. With two or more, see exercise 05. Or ask whether one of
them is something that `page` could work out.
