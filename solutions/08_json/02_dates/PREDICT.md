# Predict before you run

Read booking.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## fromJSON returns a Booking, whose startsAt is typed Date. At runtime, what is `typeof back.startsAt` after a round trip?

"string". JSON.stringify wrote the Date as an ISO string and JSON.parse
left it a string. `as Booking` only tells the compiler what to believe; it
checks and converts nothing at runtime.

## What does fromJSON do with a startsAt of "next tuesday"?

Returns it without complaint, as a string. Nothing looks at the value, and
even new Date("next tuesday") would not throw: it gives an Invalid Date
whose getTime() is NaN.

## Ready? Write yes below once your answers are final.

yes
