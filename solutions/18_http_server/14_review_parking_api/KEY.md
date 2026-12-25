# Key

## app.ts:26

kind: problem
also: 25, 27, 29, 31
cue: weak-test
Hono runs what matches a request in the order in which it was registered. The key check is registered below this
route, and the route answers without going on, so the check never runs. Anyone who knows or guesses
the id of a booking can delete it, while reading the same booking still needs the key.

The new test sends the key, like the tablets, so it cannot see this. For every route behind a lock there should
be one test without the key, and here it would have turned red. The repair is to move `app.use` up, above
everything that begins with `/bookings`.

## app.ts:18

kind: problem
also: 19, 22
cue: text-as-number
"All levels" sends `?level=`, which is an empty text and not a missing one. `Number("")` is 0, and 0 is a real level.
So the visitor who asks for everything sees the ground floor, and drives away although level 2 is
empty. Nobody gets an error, because 0 is a whole number.

The check for `roof` makes the line look careful. For a number from a form, think of three cases: missing, empty, and not a
number. Treat `""` like a missing level here. The tests try 2 and `roof`, and the value that the form sends first is not
among them.

## app.ts:12

kind: problem
cue: swallowed-error
`err` can be anything that goes wrong, also in code that you have not written. If the file with the spaces is missing, each
visitor of the website reads `ENOENT: no such file or directory, open '/srv/parking/spaces.json'`. With a database it could be an
address with a password in it. That helps nobody at the entrance, and it helps somebody who is looking for a way in.

The old sentence was meant for strangers, and the details went into the log one line above. That is the right
division. If the desk needs more, give each error a short number, write it in the log as well, and show only the
number.

## store.ts:36

kind: problem
also: 35, 37, 38
cue: check-then-act
Read everything, leave one out, write everything back: between the first step and the last, another desk can do
the same. Both read the list with both bookings. The second one to write puts back the booking that the first
one has just removed. Both tablets say that it worked, and a space stays blocked for a guest who will not come.

One tablet alone never shows it, and neither does a test with one request after the other. In one process it is enough
to let the changes to this file wait for each other. A database does it for you with one `DELETE` for one
row, and chapter 19 is about that. If the website also writes to this file, the same thing happens to new bookings.

## app.ts:28

kind: fine
cue: repeated-effect
`cancel` says whether there was such a booking, and the route throws that away. A 404 would be possible, but look at who asks:
a tablet that repeats its request because the first answer got lost. The booking is gone, just as it
should be, and "no such booking" would send somebody to look for a mistake.

DELETE means that the thing is not there afterwards, and that is true each time. It would be another matter
if people typed the id by hand, because then a typing error deserves an answer.

## app.ts:21

kind: fine
cue: untrusted-text
A star that lets every website in looks like an open door. It says that scripts on other sites may read this
answer, and everybody can read it anyway, without a key and without a cookie. The description names who needs it.

The header is set in this one handler only. On `/bookings` it would be worth a question, and together with cookies much
more than one. A list with the address of the shopping centre would work too, and it needs a change for each new
neighbour.

## app.ts:17

kind: style
`wanted` is the text and `level` the number, and you have to read both lines to see it. `levelText` would be clearer. It is not
worth a comment next to a lock that stays open. The repair changes these lines anyway.

## app.test.ts:42-47

kind: extra
also: 35, 36, 37, 38, 39, 40
cue: weak-test
Both new tests walk the path that the author had in mind: with the key, one after the other, with a level that exists. All
four problems lie one step beside it.

When you review a test, ask what is always the same in it. Here it is the key, a single desk, and a level
that somebody has typed.
