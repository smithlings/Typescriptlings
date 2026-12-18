Hints for this exercise, from far to near. Take one at a time.

## Where the rejection happens

The second test gets "503 from CDN" back as a rejection, so the catch in
avatarFor never ran. Ask when the download rejects, and where avatarFor's
code is at that moment.

## return hands over a promise unsettled

`return download(userId)` leaves the try straight away, with the promise
still pending. When it rejects a moment later, the try is already over.

## Settle it inside the try

Make the promise settle while the code is still inside the try, by
waiting for it before returning its value.
