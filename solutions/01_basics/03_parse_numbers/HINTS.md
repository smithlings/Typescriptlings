Hints for this exercise, from far to near. Take one at a time.

## The parser is too forgiving

Try the rejected inputs by hand: type `node` in a terminal, then
`parseInt("12px", 10)`. `.exit` leaves. The current parser turns several of
them into numbers instead of refusing them.

## Convert the whole string or nothing

Number() gives NaN for a string that is not entirely a number. An empty or
blank string becomes 0, so make sure that a 0 is refused too.

## Then check the kind of number

After converting, the value must be a whole number and at least 1.
Number.isInteger answers the first half.

## What is left: other ways to write a number

"0x10" and "1e2" are whole numbers for Number. String() turns a number back into
text the plain way. Compare that with what was typed, without the spaces around
it.
