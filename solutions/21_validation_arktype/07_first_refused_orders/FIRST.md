# First move: sixty orders a day are refused

A message from the owner of a wholesaler for bakeries. 140 shops order flour, sugar and
boxes from her. Each shop has its own ordering program, and it sends an order as JSON.
Her server checks each order with an ArkType schema. If the order does not fit, the server
answers 400, stores nothing, and writes the shop, the error messages and the text of the
request to a log.

> Since Tuesday our server refuses about 60 orders a day. Before that it was five. On
> Tuesday morning we put a new version of the schema live: from now on an order has to have
> a postcode. We told all shops in October. Two bakers have called me because their flour
> did not come. Shall we take the new version back, or switch the check off until we know
> more?

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. Count yesterday's refused orders in the log by shop and by error message. (5 minutes)
b. Compare the schema of Monday with the one of Tuesday, line by line. (10 minutes)
c. Take three shops with refused orders. For each, put the text of a refused order next to the text of one that was accepted on Monday, which is in the archive. (20 minutes)
d. Switch the check off for a day, and look at what is stored. (a day)
e. Ask the makers of the ordering programs what they have changed lately. (3 days)

Causes:

1. The schema of Tuesday refuses something that the schema of Monday took.
2. Some shops have begun to send a value in another way than before.
3. Long orders arrive cut off, so their text ends in the middle.
4. A few refused orders are sent again and again, and every try is counted.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: most messages name the postcode, and they come from many shops
Check: a

## Move 2

Expect: the quantity was a number on Monday too, and only our schema has changed; or each text is the same order once more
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

Cause: 2

## Next time
