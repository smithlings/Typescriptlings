Hints for this exercise, from far to near. Take one at a time.

## Where the digits go

`Number(order.id)` and `JSON.parse` both turn the id into a float, which
keeps only about 16 significant digits. The bigint is fine; the trip
through number is the loss.

## Writing exact text

JSON.stringify can be handed a value that it writes out as given text,
unquoted, so the digits of the bigint go straight into the output.

## Reading exact text

A reviver passed to JSON.parse now gets a third argument with the source
text of each number. Build the bigint from that text, only for the id.
