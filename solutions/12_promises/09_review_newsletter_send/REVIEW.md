# Review: the newsletter goes out faster

A colleague at a museum asks for your review. The tests are green. The whole change is in
`change.diff`, with the line numbers of the new files.

> **Send the mails at the same time, and remind the guests of a tour**
>
> The newsletter goes to 340 people, one after the other, and that takes eleven minutes. Now all
> mails go out together. I asked the mail service: up to 1,000 at once are fine.
> New: `remindGuests` writes to the guests of a tour on the evening before.
> The report for the office and the lines on the page "What we sent" are the same as before.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

mails.ts:51 the first refused address ends the wait, so the office gets one address of several, and the process ends while mails are still going out
mails.ts:61 nobody waits for the log, so the process can end before the line for "What we sent" is saved
mails.ts:71 forEach does not wait for the mails, so the log says that the guests were reminded and the process ends before they have been

## Next time

## Ready? Write yes below once your answers are final.

yes
