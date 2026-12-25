Hints for this exercise, from far to near. Take one at a time.

## total is fine; look at freeShipping and toCents

total adds whole cents. freeShipping turns each price into dollars first, and
toCents multiplies dollars. That is where fractions creep in.

## Compare in cents

Add the prices as cents, which stay exact, and compare the sum with the
threshold in cents. No division is needed anywhere.

## The typed price

After the multiplication the result is a tiny bit too high or too low, never by
half a cent. So the whole number that is nearest is the right one. Math has a
function for that. Cutting the fraction off would turn 1998.99 into 1998.
