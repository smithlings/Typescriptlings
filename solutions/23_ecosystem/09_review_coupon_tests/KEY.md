# Key

## coupon.test.ts:26

kind: problem
also: 4, 14, 22, 23, 24, 25
cue: weak-test
The test computes the price in the same way as the code, with the same functions. `priceWith` is
`total` minus `discount`, and so is the expected value. A coupon that takes off half of what it
should is wrong on both sides, and they are still equal. The title promises the most of the four
tests, and this one can hardly fail.

It was also the one that replaced `2_999`, a number that somebody had worked out by hand. A
property needs a rule that you can check without the code under test, as the last two do. When
there is no such rule, a few examples are the better test, and both kinds can stand in one file.

## coupon.test.ts:34

kind: problem
also: 18, 21, 31, 32, 33, 35
cue: weak-test
A basket has at most four lines with three pieces of 9.00 each, which makes 108.00. The minimum
of a coupon starts at 100.00 and goes up to 500.00. So the runs end at this `return`, and a run
that checks nothing counts as passed. Of 300,000 baskets that fast-check made, one got past
it. A coupon that never takes anything off stays green.

`fc.pre(...)` in place of the `if` would have told: fast-check counts what it throws away and
fails when it is too much. Better is not to throw away at all, and to make a coupon whose
minimum fits the basket, for example the total itself. That is also the value where `<` and `<=`
differ, and the old tests had it.

## coupon.test.ts:12

kind: problem
also: 6, 7, 8, 9, 10, 16, 17, 30
cue: weak-test
"Any basket" has at least one line, and nothing in it is free. "Any coupon" stops at 99%. An
empty basket, a gift for 0 and a coupon of 100% can all happen in the shop, and `coupon.ts` says
so. The old examples had two of the three, and they are gone. If `total` fails for an empty
basket tomorrow, a customer who takes out the last plant finds it, and no test does.

fast-check likes to try the ends of a range, but only of the range that you give it. So the
limits of an arbitrary deserve the same look as the limits in the code. Take away `minLength`,
start the prices at 0, and end the percentage at 100.

## coupon.test.ts:19

kind: problem
also: 14, 50, 51, 52, 54
cue: weak-test
Nothing checks this limit any more. `atMost` is in every coupon that fast-check makes, and that looks like a
check. But no line of the file asks whether a coupon stayed below it. If somebody drops the
`Math.min` in `coupon.ts`, all four tests stay green, and 25% off a garden house for 900.00 costs the
shop 225.00 and not 50.00.

The red lines had it: `90_000` became `85_000`. One more property is enough, that no coupon takes
off more than its `atMost`. The baskets here are large enough for it.

## coupon.test.ts:5

kind: extra
also: 15, 20
cue: weak-test
The examples with real numbers are gone, and that is a loss: `2_999` and `85_000` were worked out by hand, and nothing in the
new file knows a single price. An example says what is right for one basket, a property says what holds for all of them, and a good
file has both. What the shop loses with each of them stands at the problems: the sum that is now compared with itself, the
limit, the minimum, and the empty basket. A comment on a removed test counts for the problem that this test would have found.

## coupon.test.ts:45

kind: fine
cue: weak-test
This looks too weak: a price between nothing and the full total is not yet the right one. But it
is a rule that holds for every basket, and it does not repeat the code. Together with the line
above it finds a coupon that forgets to round, one that takes off more than the basket costs,
and one that makes the basket dearer.

A property rarely says what the result is. It says what can never happen, and several of them
together leave little room. This would be a problem if it were the only test for the price. For
that, the examples have to come back.

## coupon.test.ts:57

kind: fine
also: 56
cue: weak-test
A single fixed case in a test about "any" basket looks like a left-over. It is the best place
for it. Somebody met this case in the shop, fast-check would rarely make it again by chance, and
with `examples` it is tried on every run, before the others. If the rounding changes back, this
line turns red.

The comment says where the case comes from, so nobody throws it away in a year. A fixed `seed`
for the whole test would be another matter: then all runs would try the same 100 baskets for
ever, and the point of the tool is lost.

## coupon.test.ts:43

kind: extra
cue: weak-test
With `minimum: 0` the coupon always counts, and that is right for this test. But the test at line 31 is
the only other one that looks at a minimum, and its baskets never get there. So nothing asks what
happens below it: without the first line of `discount`, a customer with a basket for 20.00 gets the coupon
for baskets from 100.00 on, and all four tests stay green. One more property would do: below the minimum the
price is the total.

## coupon.test.ts:53

kind: style
`{ ...coupon, minimum: 0 }` stands here and in the test above, and a second arbitrary with the name
`couponsThatCount` would say why. Nothing goes wrong as it is: the reader sees in one line what was
changed. In a review with four real problems, a remark about a repeated half line costs more
attention than it is worth.
