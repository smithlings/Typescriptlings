# First move: quick on Monday, gone by Sunday

A message from an auction house that sells old furniture on its own website. Visitors look
at pictures of the lots and can follow a sale on a page that shows each new bid at once.
The site is one Node server with a database. It is started again every Monday at 6:00, when
updates are put in.

> Good morning. Since the report on television we have had many more visitors, and our
> website cannot cope. On Mondays it is quick, by the weekend every click takes seconds,
> and last Sunday evening it was gone for two minutes in the middle of a sale. The hosting
> company says that a server with twice the memory costs 90 euros more a month, and that
> we should book it before the weekend. Shall I say yes?

It is Thursday. You can run any of these checks. They do not cost the same, and one check
can decide what the next one is worth.

Checks:

a. Open the graphs of the hosting company for the last two weeks: visits, open connections, processor and memory. (5 minutes)
b. Book the larger server and see how the next weekend goes. (4 days and 90 euros)
c. Take two heap snapshots of the running server, an hour apart, and compare them. A heap snapshot lists the objects that are in memory and what holds on to them. The site stands still for some seconds each time. (an hour and a half)
d. Log the duration of every database query, and compare today with Saturday. (3 days)
e. Read the whole program, all 9,000 lines of it. (2 days)

Causes:

1. More people visit the site at once than one server can answer.
2. The table of bids gets longer every day, and the query for a lot gets slower with it.
3. Pictures are kept in memory so that they load faster, and none is ever thrown out.
4. Something of each visit to a sale stays in memory after the visitor has gone.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: twice as many people at the weekend as on Monday, and a busy processor
Check: a

## Move 2

Expect: what fills the memory is pictures, or something that belongs to visits that are over
Check: c

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 4

## Next time
