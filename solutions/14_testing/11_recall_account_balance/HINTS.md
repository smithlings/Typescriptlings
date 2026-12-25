Hints for this exercise, from far to near. Take one at a time.

## The balance says zero, the account says no

For 0.10, 0.20 and -0.30 the page shows $0.00 but settled is false.
Print the sum itself, not the formatted balance.

## Look past the second decimal

The sum is a few billionths away from zero. toFixed(2) hides that;
=== does not. Ask where the amounts became fractions.

## Add whole cents

Turn each amount into a whole number of cents before adding, compare
those, and divide by 100 only to format.
