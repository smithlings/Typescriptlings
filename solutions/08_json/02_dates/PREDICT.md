# Predict before you run

Read booking.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## fromJSON returns a Booking, whose startsAt is typed Date. At runtime, what is `typeof back.startsAt` after a round trip?

It is "string". JSON has no date type: JSON.stringify writes the Date as ISO
text, and JSON.parse has no reason to turn that text into anything else. `as
Booking` only tells the compiler what to believe. It checks and converts
nothing when the code runs.

## What does fromJSON do with a startsAt of "next tuesday"?

It returns a booking with that text in startsAt, without an error, because
nothing looks at the value. `new Date("next tuesday")` alone would not help,
because it does not throw either. It gives an Invalid Date, whose getTime()
is NaN, and your code has to check for that.

## Ready? Write yes below once your answers are final.

yes
