# Key

## 1

verdict: depends
cue: unbounded-fan-out
The open fact is how many lines an order can have. If the form stops at 40, all the requests fit
under the limit of 50, and asking for everything at once is the fastest way. If a hotel sends its
order for the season with 300 lines, the service refuses most of the requests. Sending it again
does not help, since the same order fails each time.

The code gives no hint, because a type such as `readonly Line[]` has no length. Look for the
place that lets the list in: a form with a fixed number of rows, a schema with a maximum, or a
file upload with neither. Only a rule that is enforced makes the answer safe.

## 2

verdict: broken
cue: lost-narrowing
`current` is a `let` that all calls share. While `fetchWords` waits for the first song, the
listener skips, and `current` becomes the second one. Then the function goes on and shows the title
of the second song above the words of the first.

The compiler has narrowed `current` to a `Song`, and after the `await` it is still one. It is only
a different song. So no type and no exception points to the mistake. Put the value into a `const`
before the wait, and the title and the words belong together. There is a second question here:
should the words of a skipped song be shown at all? A check `if (current !== song) return` after
the `await` answers it.

## 3

verdict: fine
cue: lost-narrowing
The second check looks like a leftover from copying, and the compiler even considers it impossible:
it still believes in the first one. It is the line that makes this correct. During the `await` the
porter's program can set `visitor` to `null` or to someone else, and the value that counts is the
one after the wait.

Between the second check and `say` there is no `await`, so nothing can come between them. A `const`
at the top would be the usual answer, but here it would greet a person who has gone. Which value is
wanted, the old one or the new one, is said in the text and never in the code. In real code someone
tidies this line away, so it deserves a comment or a test.

## 4

verdict: broken
cue: default-sort
The sort compares the clock on the wall and never gets as far as the offset. Istanbul sends at
11:10 with +03:00, which is 8:10 in UTC. Berlin sends at 10:15 with +01:00, which is 9:15 in UTC.
As text 10:15 is smaller, so Berlin gets the order although Istanbul was an hour earlier. In
March, Istanbul can never win against an answer from the same hour.

The format is ISO 8601, and "ISO dates sort as text" is true so often that nobody checks it. It
holds only if all the texts have the same offset. Compare the moments instead, with
`Date.parse(a.sentAt) - Date.parse(b.sentAt)`. Text like this usually comes from several
machines, so read the end of the string too.

## 5

verdict: broken
cue: unbounded-fan-out
The 20 is in the wrong place. Inside a group the farms are asked one after the other, but all the
groups start together. 30,000 farms make 1,500 groups, so 1,500 requests are open at once, and the
service refuses nearly all of them.

The code has everything one expects to see: a limit, small groups, and a loop with an `await`. To
judge it, ask which part waits for which. `Promise.all` stands around the groups, so their number
is the number of open requests, and that number grows with the data. The other way round it works:
a loop over the groups, and `Promise.all` inside each one. With 200 farms there are ten groups, so
a trial with a small list stays below the limit and proves nothing.

## 6

verdict: fine
cue: lost-narrowing
A `!` in a callback that may run minutes after the check looks careless. But the settings are
frozen, so an assignment to `proxy` throws, and no other object ever takes their place. What was
true at the check is true at the fifth attempt.

`readonly` alone would not be proof. It only forbids writing through this type, and whoever holds
the same object under another type may still change it. The freeze closes that gap. A
`const proxy = settings.proxy` before the check would save both `!` and convince the compiler too,
which makes it the nicer form. That is a remark for a review and not a bug.

## 7

verdict: fine
cue: unbounded-fan-out
`Promise.all` over 20,000 parts looks like 20,000 requests. What it really creates is 20,000 small
promises, and nearly all of them only wait in the queue. `slots.run` receives a function and not a
running request, so it decides when `put` is called. Never more than ten are open. The waiting
promises take between 10 and 20 MB, which a program like this has.

The arrow function is what makes it work. `slots.run(put(part))` would start every request at
once and leave nothing to hold back, but the type of `run` does not let that through. In
real code, check that everybody shares the same `slots`. If each caller makes
its own, each of them gets ten.

## 8

verdict: broken
cue: sequential-awaits
The loop asks the second car park only when the first has answered. Fourteen times 300 ms is 4.2
seconds, and the board has two. The calls do not need each other, and each goes to a different
computer, so nothing speaks against asking all of them at once. Then the whole board takes as long
as the slowest answer.

The order of the lines is no reason for the loop. `Promise.all(carParks.map(...))` returns the
results in the order of the list, whichever answer comes first. Such a loop passes every test,
because in a test the answers come at once. Multiply the time of one call by the length of the list,
and compare the result with the time that the text allows.

## 9

verdict: broken
cue: lost-narrowing
The check runs now, and the callback runs 30 seconds later. If the user signs out in between, `ping`
receives `null` and sends `Bearer null`, and the log gets one more attack that never happened.
Everyone who signs out while a timer is waiting causes this once.

Without the `!` the compiler complains, because it does not carry a check on a property into a
callback. The `!` tells it that the author knows better, and the check three lines above seems to
prove that. It proves it only for the moment in which it ran. The check has to move into the
callback, directly before `ping`.

## 10

verdict: depends
cue: repeated-effect
The open fact is what the wholesaler does with a `reference` that it has seen before. If it recognises
the number and answers for the order it already has, three attempts are as good as one, and the shop
gets its roses once. If it only prints the number on the delivery note, a slow morning brings
two or three times the roses, and the bill for them.

No answer does not mean that nothing happened, and the text says so. The code sends the same number
each time, which is all that this side can do. Whether it helps is decided on the other side, so
the place to look is the wholesaler's documentation. In real code a field with a name like this
is easily taken for a promise that nobody has made.
