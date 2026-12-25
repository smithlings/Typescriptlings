Hints for this exercise, from far to near. Take one at a time.

## The locale is never used

formatPrice takes a locale and ignores it. Every reader gets the same
string, in a shape no reader writes.

## Intl has a number formatter with a currency style

`Intl.NumberFormat` is built like the examples in the header. Its options
include a `style` for currencies and the code of the `currency`.

## Whole units, not the smallest ones

`format` wants whole dollars, or whole yen. How many decimals does each of the
two have? The formatter knows it: look for `maximumFractionDigits` in what its
`resolvedOptions()` gives back.
