# Before you write it

Read API.md and the header of orders.ts, then write your answer under each question and
save. The runner does not run the tests until every question has an answer. It keeps your
first answers, so you can compare them with the ones at the end.

## Think of three ways in which a program for this API prints too few packing lists while nobody sees an error.

It stops at an empty page, or at one that is shorter than the others, although only `null` ends
the list. It takes a missing `next_cursor`, or an empty one, for the last page, for example
with `while (cursor)`. It joins the cursor into the address, the `+` in it arrives as a space, and
the server starts somewhere else. Or it catches the error of page 7 and prints what it has. A
list that is too short looks like a quiet night. So each of these has to be an error, or has to
work.

## The maker renames `total_cents` to `total` one day. What should happen that night, and what would `as Order` have done?

The job should stop at the first order, with "total_cents" in the message, before anything is
printed from that page. With `as Order` it goes on: `totalCents` is `undefined`, the packing lists
say "NaN", and somebody finds out at the post office. The type says what we hope for, and only a
check at the border tells us when it is no longer true. New fields are different: the maker has
announced them, so a program that refuses them stops for nothing.

## Ready? Write yes below once your answers are final.

yes
