# Key

## a

cost: 5 minutes
61 orders were refused yesterday.

    57  lines[0].quantity must be a number       3 shops
     3  postcode must be a string (was missing)  2 shops
     1  email must be an email address           1 shop

The other 134 shops had no refused order. The three shops at the top had no accepted one.

## b

cost: 10 minutes
One line is different:

    Monday     "postcode?": "string",
    Tuesday    postcode: "string",

The part about the lines of an order was last changed two years ago. It says
`quantity: "number.integer >= 1"`.

## c

cost: 20 minutes
You take the three shops with the most refused orders. The picture is the same for all of them:

    Monday, accepted      "lines":[{"article":"K-12","quantity":6}]
    yesterday, refused    "lines":[{"article":"K-12","quantity":"6"}]

Both texts are complete and both have a postcode. You also look at the order numbers of all
refused orders of the three shops. Each number is there once.

## d

cost: a day
No order is refused. In the evening the warehouse reports a pallet with 61 bags of flour for a small
bakery. The order says "6", and the program that prints the packing list adds one bag as a gift
for every new customer. With a text, `+ 1` puts a 1 behind the 6.

## e

cost: 3 days
Eleven firms make these programs. Eight answer. One of them writes that version 9 came out on
Tuesday, that it has a new order form, and that "nothing has changed in the export". Three of the
140 shops have installed it.

## cause 1

verdict: wrong
The date fits, and that is all that speaks for it so far. If the new schema were too strict,
which field would the messages name, and how many of the 140 shops would have the problem?

## cause 2

verdict: right
Three shops have a new version of their ordering program, and it sends the quantity as the text
"6". That it came out on the day of your own change is chance. Taking your version back would
have helped the two shops without a postcode, and the 57 orders would still be refused.

The check did its work: it kept texts out of a program that calculates with them. Two
things are left to do. Tell the maker of the program, with one line from the log. And until they have
repaired it, decide in the schema if you want to take such a text: a union of
`"number.integer >= 1"` and `"string.integer.parse"` with the same limit gives your code a number in
both cases. In a real log the messages are rarely this equal. Leave out the index of the
line, or `lines[0]` and `lines[7]` are counted as two problems.

## cause 3

verdict: wrong
A text that ends in the middle is not JSON any more. What would the message say then, and could it
name a field in the first line of the order?

## cause 4

verdict: wrong
It happens: many programs send a request again after an error. The number of refusals would then
say little about the number of orders. What would you compare to find out if two refusals belong to
the same order?

## order

moves: a, c
cue: text-as-number
A validation error says where and what, so the refused orders can be counted by reason before anybody
reads a line of code. That takes five minutes and gives a field and three shops. A schema that has become too
strict would show the postcode, and orders that are cut off have no fields at all. What is left is whether
those shops send something new or the same few orders many times, and two texts next to each other answer
both.

Check b is cheap and tempting, because everybody looks at their own change first. It shows that the
change has nothing to do with the quantity, and not what has. Switching the check off
moves the fault to where nobody sees it until the van is loaded.
