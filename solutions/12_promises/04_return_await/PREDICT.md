# Predict before you run

Read avatar.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, the download rejects with "503 from CDN". Does the catch inside avatarFor run?

No. `return download(userId)` leaves the try at once, carrying a promise
that has not settled yet. It rejects after the try block is over, so the
catch never sees it, and avatarFor's own promise rejects with the same
error.

## What does the caller's await avatarFor("u1", failing) give?

It throws Error("503 from CDN"). The caller gets the rejection, not
DEFAULT_AVATAR. The first test, where the download succeeds, passes.

## Ready? Write yes below once your answers are final.

yes
