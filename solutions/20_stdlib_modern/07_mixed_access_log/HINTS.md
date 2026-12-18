Hints for this exercise, from far to near. Take one at a time.

## Two separate problems

The counts are wrong (/api/orders shows 1 request), and the German
percentage has the wrong separator and spacing.

## The grouping keeps only the last entry

The loop sets each path to a one-element array, replacing what was there.
There is a built-in that groups a list by a key, from 07_maps_sets.

## Percentages are a locale question too

Intl.NumberFormat has a percent style. It takes a fraction (0.333, not
33.3) and an option that limits the fraction digits to one.
