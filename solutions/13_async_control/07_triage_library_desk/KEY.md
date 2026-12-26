# Key

## 1

verdict: fine
cue: zero-or-absent
An empty nickname and a missing one mean the same thing here: this member has no
nickname. `||` skips both, so the card shows the full name. With `??` the member who
emptied the field would get a card with no name on it.

You may have learned to replace every `||` with `??`, and for a number that is
usually right. The question that decides it is what the code should do with a real
`""` or a real 0. If this were a number of reserved seats, 0 would be an answer and
`||` would throw it away. Real code often mixes the two in one object, a nickname
next to a limit, and one operator is then used for all of them out of habit.

## 2

verdict: broken
cue: floating-promise
`return work(scanner)` leaves the try block with a promise that is still pending. The
finally block runs at once and closes the scanner while `work` is waiting for its first
barcode. `return await work(scanner)` keeps the function inside the try until the work
is done.

Watch for a promise returned from inside `try`. Anywhere else, `return` and `return
await` give the caller the same result, which is why many people delete the await as
noise. If `work` were an ordinary function that returned a finished value, this code
would be right. In real code the resource is a database connection or a temp file, and
the error says "connection is closed" in a query that has nothing wrong with it.

## 3

verdict: broken
cue: float-money
Two fees of 0.10 and 0.20 add up to 0.30000000000000004. The member puts 0.30 on the
desk, `paid >= owed` is false, and the desk refuses someone who paid the exact amount.

What gives it away is a comparison on a sum of fractions. The start value for `reduce` is
there and the logic is right, so the eye moves on. With whole cents, the same function
would be correct. Rounding the sum before comparing also works, as long as every
place that compares remembers to do it. Many amounts add up exactly, so support only hears "it refuses some
people". A test with fees of 0.50 never shows the bug.

## 4

verdict: fine
cue: default-sort
`toSorted()` with no comparator compares text, and this text was made for that. The year
comes first, then month and day, each with a fixed number of digits, so the order of
the strings is the order of the days. With no loans, `[0]` gives undefined, which the
return type says and the page expects.

The sort without a comparator is worth stopping for every time. It is wrong for numbers,
where "10" comes before "9", and it would be wrong for dates written as 9.3.2026. So look
at what the strings contain before you look at the sort. In real code the risk
is one source that writes `2026-3-9`, which sorts after every date in October.

## 5

verdict: depends
cue: repeated-effect
The fact that flips it is what the city's computer does with a second request for the
same loan. If it keeps one extension per loan, the repeat changes nothing and this loop
is fine. If every request adds four weeks, a lost answer gives the member eight weeks, or
twelve.

The loop itself is sound: it stops after three attempts, and it passes on the last
error. The cue is a retry around a call that changes something, because a rejected
call may have done its work. Reading data again is normally safe. In real code the
answer is in the other team's documentation, or in a request id that lets
them recognise the second attempt.

## 6

verdict: broken
cue: check-then-act
Two requests run `find` before either has reached `add`. Both see that nobody has the
book, both add a row, and both members are told it is theirs.

JavaScript runs one piece of code at a time, and that makes this look safe. But every
await is a place where another request gets its turn, so what you read before it may
be out of date after it. The check would be sound if it and the write were one step: a
unique constraint on the book, or one statement that inserts only when no row exists.
Without an await in between, on a Map in a single process, it would be fine too. In real
code it appears as one double booking a month, always on the busiest day.

## 7

verdict: fine
cue: sequential-awaits
Each label waits for the one before it, which is what this printer needs. With
`Promise.all` over `map`, every job would start at once and the printer would reject all
but the first.

An await in a loop is worth a second look, because it is often a page that loads in three
seconds instead of one. Ask whether the steps need each other. Here they do, twice: the
device takes one job, and the order matters. If `print` only looked up a title on a
server that takes many requests at once, the loop would be slow for no reason. In real
code the reason to wait is rarely written down, so a one-line comment saves the next
person from "improving" it.

## 8

verdict: broken
cue: shared-mutation
Spread makes a new object and copies the reference to `books`. All lists point at the one
array inside `EMPTY`, so a book that one member adds shows up in everybody's list, and in
every list made later.

The name and the open flag behave, because they are replaced and not changed. That is
why a quick try with one list looks right. Look for an array or object inside whatever
is being spread, and then for someone who changes it in place. If the page wrote
`list.books = [...list.books, title]`, sharing would do no harm. In real code the shared
object is often the default settings, and restarting the server "fixes" it until
the next change.

## 9

verdict: broken
cue: leftover-listener
Every call adds a listener to `shutdown`, and nothing removes it when the timer wins. That
is 86,400 listeners a day, each holding its timer and its promise, so memory grows until
the counter dies.

`once: true` looks like the cleanup, but it removes a listener after the event fired,
and this event fires once, at the very end. Compare the two lifetimes: a pause lasts a
second, the signal as long as the program. On a signal that belongs to one request the same code
would be harmless, because both are thrown away together. The timer needs to remove the
listener, or use `setTimeout` from `node:timers/promises`, which takes a signal and
does it for you. It also misses an abort that came before the call; check
`shutdown.aborted` first.

## 10

verdict: fine
cue: floating-promise
The call to `count` has no await, on purpose: the desk goes on at once. It also has a
catch, so a failure is written to the log and cannot become an unhandled rejection, which
would stop the whole program. The loan, which does matter, is awaited.

A promise without an await asks two questions: does anyone need the result, and who hears
about it if it fails? Both are answered here. Remove the `.catch` and the first
broken statistics server takes the desk down with it. If the count were the fee the member
has to pay, not waiting would be wrong as well. In real code you will often see `void`
in front of such a call, which tells the linter that it was meant.
