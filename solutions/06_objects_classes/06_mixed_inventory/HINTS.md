Hints for this exercise, from far to near. Take one at a time.

## Two doors for a reference

The stock map is private, but #stock only protects the name. One method
returns the Map itself, and one takes the caller's Map and keeps it. In both
cases two parties hold the same object.

## Copies at both doors

The Map constructor accepts another Map and copies its entries.

## Quantities

ship(sku, -2) passes the check for "more than it has" and adds two.
receive(sku, -2) takes two away. Ask what a quantity has to be before either
method uses it. NaN fails every comparison, so test for what you want and not
for what you do not want: `Number.isInteger(x)`, and then the smallest one allowed.

## One rule in one place

Write the check once, as a function that throws, and call it first in every
method that takes a quantity. A counted level may be 0, and a delivery of 0
is a mistake.
