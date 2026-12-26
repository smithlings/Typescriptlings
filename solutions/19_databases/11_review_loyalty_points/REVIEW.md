# Review: free lunches, and the database does the adding

A colleague at a café asks for your review. The tests are green. The whole change is in
`change.diff`, with the line numbers of the new files.

> **Vouchers for a free lunch, and a list for the office**
>
> Some members have thousands of entries by now, so the database adds up the points. The
> balances stay the same.
> New: `redeem` gives a voucher for 100 points. The till reads the code from the next card
> of the roll. If `redeem` throws, the till shows the error, and the waiter takes another card.
> New: `members` lists all members, with the oldest or the newest first.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

points.ts:41 entries of the old till have no status, and NULL <> 'void' is not true, so members lose all points from before May
points.ts:42 SUM over no rows is NULL, so a new member reads "You have null points."
points.ts:55 when the code was used before, this throws after the 100 points are gone, and the next card takes 100 more

## Next time

## Ready? Write yes below once your answers are final.

yes
