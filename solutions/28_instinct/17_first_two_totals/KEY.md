# Key

## a

cost: 2 days
Both programs round the VAT per order. They take off refunds on the day when the money goes back,
and both use the time in Berlin. You find one real difference: the shop shows delivery costs in a
line of their own. It changes no total.

You now know that two programs that get the same orders come to the same result.

## b

cost: 15 minutes
29 of the 30 days are equal to the cent. The other one is Saturday the 28th:

    day      shop       books      difference
    26 Nov   3,120.45   3,120.45       0.00
    27 Nov   4,871.20   4,871.20       0.00
    28 Nov   9,904.60   9,222.25     682.35
    29 Nov   4,236.90   4,236.90       0.00

## c

cost: 20 minutes
You pick a day. For most days the two lists are the same. For the 28th they are not: the shop has
541 orders and the books have 500. The first 500 are the same in both. The 41 that are missing in
the books are the last ones of the day, from 20:47 on. Each number is there only once in the shop's
list, and no customer is there twice in the evening.

## d

cost: 5 minutes
The month is closed. In December the difference is 11,300 euros, on nine days, and the tax adviser
asks what was rounded there.

## e

cost: 10 minutes, and an afternoon to undo it
The books now say 171,460.70 euros. The transfer does not look whether an order is there already.
Someone has to find out which entries are the second ones.

## cause 1

verdict: wrong
Rounding is a good first thought, because it really does differ between programs. It makes many
small differences, though, one for each order that ends on half a cent. What would the days look
like then, and how far could 5,214 half cents bring you?

## cause 2

verdict: wrong
This would make the shop's total the higher one, and it is. But refunds happen all the time, and
somebody has closed eight months without a difference. On which days would you see it, and what
would the lists of orders say?

## cause 3

verdict: wrong
It happens, and the 1st of December is when one would notice. An order that slips over midnight is
missing on one day and turns up on the day after. Which days would you look at, and would the two
differences have the same sign?

## cause 4

verdict: wrong
An order that is counted twice makes the shop too high on one day, so this can look the same as the
right cause for a long time. Which list of numbers would show it, and what would you see twice in
it?

## cause 5

verdict: right
The transfer asks the shop for the orders of one day and copies what it gets:

    const page = await shop.get(`/orders?day=${day}&limit=500`);
    for (const order of page.orders) await books.add(order);

The shop answers with 500 orders and a link to the next page. Nobody reads the link, and nothing
fails. For nine months no day had more than 500 orders. The 28th was the first, and there will be
more before Christmas.

The repair is to read on until there is no next page. A program that copies things should also say
how many it was offered and how many it wrote. Then 541 and 500 would have been in the log that
night. And before the 41 orders are copied, the transfer has to skip those that the books already
have.

## order

moves: b, c
cue: unchecked-outside-data
Two totals say that something is wrong, and nothing about where. The question "which code is wrong?"
sends you into two programs that are both right. Cut the difference into pieces first. How it is
spread already rules causes out: a little on every day would be rounding, two neighbouring days
would be midnight, some scattered days would be refunds. One single day leaves two causes, too much
on one side or too little on the other.

Then cut once more, from a day to its orders. The numbers show who has more, and also which ones:
exactly 500, and the rest are the last of the evening. A round number like that is a limit and no
accident.

Check c alone is cheap for one day and costs ten hours for thirty. Check b tells you which day it is
worth.
