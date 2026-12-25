# Predict before you run

Read avatar.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, the download rejects with "503 from CDN". Does the catch inside avatarFor run?

No, it does not run. `return download(userId)` leaves the try block at once
and hands over a promise that has not settled yet. When that promise
rejects, the try block is long over. With `return await`, the function waits
inside the try, and the catch sees the error.

## What does the caller's await avatarFor("u1", failing) give?

It throws the error "503 from CDN". The promise of avatarFor follows the
promise of the download, so the caller gets its error and not
DEFAULT_AVATAR. When the download succeeds, you cannot see the difference.

## Ready? Write yes below once your answers are final.

yes
