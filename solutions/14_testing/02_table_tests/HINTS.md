Hints for this exercise, from far to near. Take one at a time.

## Where does the price change?

Read the doc comment and find every weight where the answer changes: the
end of the base price, each further 500 g step, and the limits of what is
allowed.

## Both sides of each edge

A row at 1000 g and a row at 1001 g together pin the first step: one
catches a step charged too early, the other a part-step rounded away. Do
the same at 1500 and 1501 g.

## Every zone, and the refusals

Give each zone a row whose price only that zone has. Then make a second
table of weights that must throw (0, 30001, a fraction) and check each with
assert.throws(() => shippingCents(...), RangeError); add a row at exactly 30000 g that must not.
