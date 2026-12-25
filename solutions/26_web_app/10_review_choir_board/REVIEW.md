# Review: the board of the choir

A colleague who looks after the website of a large choir asks for your review. The tests
are green. The whole change is in `change.diff`, with the line numbers of the new files.

> **Board: links, newest first, and a mail**
>
> Web addresses in a notice are links now, and the newest notice is at the top. Whatever
> members type is still shown as text. Anybody can join on the website, so we do not know
> all of them.
>
> A new notice goes to all members by mail. The mail server needs a few seconds and is down
> for some minutes nearly every week. The page does not wait for it, and a lost mail does
> not matter, because the notice is on the board.
>
> After writing, the browser goes back to the board, so a reload no longer pins up the
> same notice twice. A very long text is refused.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

board.ts:41 a javascript: address also parses, so a click on such a link runs a stranger's code as the member
board.ts:55 reverse turns the board's own array around, so every second visitor sees the oldest notice first
board.ts:69 when the mail server is down nobody handles the rejection, and the whole website stops

## Next time

## Ready? Write yes below once your answers are final.

yes
