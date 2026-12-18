Hints for this exercise, from far to near. Take one at a time.

## Look at the odd result

counts.get("constructor") came back as a function's source with digits
after it. Where did a function come from in a word count?

## Inherited keys

A plain object already has constructor, toString and friends from
Object.prototype. counts["constructor"] || 0 finds the inherited function,
and + 1 joins strings.

## A dictionary with no inherited keys

Count into a Map from the start, with get and set, and return it. A missing
word then reads as undefined, never as something inherited.
