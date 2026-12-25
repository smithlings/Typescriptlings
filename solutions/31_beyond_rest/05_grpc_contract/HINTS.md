Hints for this exercise, from far to near. Take one at a time.

## Two halves

The tests ask your server with a client of their own, and your client is asked for a text. Begin
with the server: its answer is an object with the fields of `Tide` in tides_pb.ts. Which of them
does the code not set, and what does a client read then?

## The names and the types

`next_high_centimetres` is `nextHighCentimetres` in TypeScript. `Trend.RISING` is a value of the
enum. An `int64` needs a bigint, and `BigInt(...)` makes one from a number. A `Date` has its
milliseconds in `getTime()`. The reading has null where the message wants undefined.

## The text

A forecast of 0 cm is a forecast, so compare with undefined. There are more than two trends: the
first value of the enum, and numbers that a newer server may send. What does your text say for
those?
