Hints for this exercise, from far to near. Take one at a time.

## The parser is too forgiving

Try the rejected inputs by hand in node. The current parser turns several
of them into numbers instead of refusing them.

## Convert the whole string or nothing

Number() rejects any string that is not entirely a number, but it turns an
empty or blank string into 0, so check for that first.

## Then check the kind of number

After converting, the value must be a whole number and at least 1.
Number.isInteger answers the first half.
