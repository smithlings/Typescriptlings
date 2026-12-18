Hints for this exercise, from far to near. Take one at a time.

## The locale is never used

formatPrice takes a locale and ignores it. Every reader gets the same
string, in a shape no reader writes.

## Intl has a number formatter with a currency style

The same Intl family as the examples in the header formats numbers. Its
options include a style for currencies and the currency's code.

## Format the amount, not the cents

Build the formatter from the locale and the currency, and give it the
amount in whole units, the cents divided by 100.
