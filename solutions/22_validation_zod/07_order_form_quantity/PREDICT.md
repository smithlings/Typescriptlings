# Predict before you run

Read line.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does readLine make of a quantity of true, [5], "0x10" and " 7 "?

The quantities 1, 5, 16 and 7. z.coerce.number() calls Number() on whatever it
gets, and Number() finds a number in all four. After that the checks see only
1, 5, 16 and 7, and these are fine quantities. The checks cannot know what stood
there before.

## A customer leaves the field empty, so the quantity is "". What does zod complain about: a missing number, wrong text, or something else?

Something else: "Too small: expected number to be >=1". Number("") is 0, so the
order is refused, but only because the smallest quantity happens to be 1. For a
field where 0 is allowed, an empty field would be accepted as 0. null does the
same.

## Is the shipped schema good enough for ?page=2 on a list page? Why?

Yes, most of the time. The value always comes from a URL, so it is text, and true
or [5] cannot arrive. "0x10" shows page 16, which costs nobody anything. Here the
body can also be JSON, and a wrong number costs money. The same schema can be
right in one place and too friendly in the other.

## Ready? Write yes below once your answers are final.

yes
