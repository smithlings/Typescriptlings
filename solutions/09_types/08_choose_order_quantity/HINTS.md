Hints for this exercise, from far to near. Take one at a time.

## Who can break the sentence?

Go through the callers one by one: the colleague who types a number, the page, and
somebody next month. For each one ask what stops 10,500 today, and when that person
hears about it.

## What do two comparisons say about NaN?

`NaN < 1` is false, and `NaN > 500` is false too. The text "20" gets past both as well,
because `<` turns it into a number. First ask whether the value is a whole number at all.

## The message for text

`${"20"}` and `${20}` give the same letters. `JSON.stringify` puts quotes around text, but it
turns NaN into null. So look at what kind of value you have before you show it.
