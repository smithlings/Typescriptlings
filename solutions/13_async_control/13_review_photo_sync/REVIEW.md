# Review: four photos at once

A colleague asks for your review of the program that brings a photographer's pictures to the gallery. The
tests are green. The whole change is in `change.diff`, with the line numbers of the new files.

> **Upload four photos at the same time**
>
> A wedding has about 800 photos. One takes three seconds, so after a wedding the laptop is busy for 40
> minutes. With four at a time it is ten. I asked the gallery: up to six at once are fine.
> Also: the wheel in the window no longer turns when there is nothing new. That was every ten minutes, and
> people thought something was wrong.
> The report and the Cancel button work as before.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

sync.ts:47 busy is set after the folder has been read, so a card that goes in during these seconds starts a second sync, and photos are uploaded twice
sync.ts:50 all photos share one minute, so whatever is not there after 60 seconds fails, and that is most of a wedding
sync.ts:57 after Cancel the remaining photos are counted as failed, and run gives a report instead of rejecting

## Next time

## Ready? Write yes below once your answers are final.

yes
