# Key

## 1

verdict: broken
cue: loose-type
`handOut` takes the locker first and gets the member first. The map is the wrong way round,
so nobody finds locker 17 in it. The first member with two lockers stops the import, with a
message about a locker M204 that does not exist.

The line with the call looks tidy, because its order is the order in the file. The compiler
sees two strings and has no reason to complain. So when a call passes two values of the same
type, go and look at the parameters, every time. One object with the names `{ locker, member
}` makes the order unimportant, and a branded type for each kind of number lets the compiler
find the mistake.

## 2

verdict: fine
cue: lost-narrowing
The check stands before two awaits and the last use after them, and the shift can change in that
minute. That would matter if the last line read `house.onDuty`. It reads a `const` that was filled
before the check, and nothing can change that one.

The copy is out of date after a change of shift, and here that is what the text asks for. So
there are two questions after an `await`: can this name still change, and do I want the old
value or the new one? The compiler answers neither of them for a property. With
`house.onDuty` it would still believe the check, and the second message could go to somebody
who knows nothing about the first, or to null.

## 3

verdict: depends
cue: zero-or-absent
The fact that flips it is the word on the slider. If it says "off", people who chose it are
woken again after ten minutes, and the 0 has to get through: `alarm.snooze ?? 10`. If it
says "standard", the 0 and the missing field mean the same, and `||` treats them the same.

It is tempting to call every `||` with a number broken. Often it is, but the code alone
cannot say so. What counts is whether 0 is a wish or the lack of one. So look at the form,
or ask the person who made it. Store `undefined` for "nothing chosen" and 0 for a real zero.
Then nobody has to look at the screen to understand the code.

## 4

verdict: fine
cue: missing-signal
The signal goes to the first call and not to the second, which looks forgotten. It is right
here. An editor who cancels a moment after the upload has ended would leave a show in the
archive that no list mentions. The second step belongs to the first, and it has to finish
once the first is done.

Two things would make a call without a signal wrong: it may wait forever, or it goes on with
work that nobody wants any more. `list` has a limit of its own, and its work is wanted. So
do not ask whether every call gets the signal. Ask what is left behind when it stops exactly
there.

## 5

verdict: broken
cue: weak-test
The only assertion stands in the `catch`. If the shop takes the old voucher, `redeem`
returns a number, the `catch` is skipped, and the function ends without a complaint. The
test is green on the day it was written for.

It does check something: an error with the wrong text turns it red. That is why it seems to
work when you try it. For each test, ask what happens if the code under test does nothing at
all, and count the assertions that run then. Here the count is zero. `assert.throws(() =>
redeem(...), /expired/)` fails in both cases. In real code the same hole appears with
`rejects` when somebody forgets the `await` in front of it: the test itself is ticked, and
the failure shows up somewhere else.

## 6

verdict: fine
cue: untrusted-text
SQL that is put together with `${}` from something a stranger can edit should make you look
twice. Look at what goes in: `marks` has a question mark for each id and not a single
character of the ids. The ids themselves go to `all`, where the database takes them as
values and never as SQL.

An `IN` needs as many placeholders as there are values, and one `?` cannot stand for a list, so this is the
usual way to write it. The check is always the same. Follow the text of the stranger, not the
backticks. Had the code joined `ids` instead of the marks, one id with SQL in it could read every table.

## 7

verdict: broken
cue: shared-mutation
The names of the winners are right, ties included, because `sort` leaves equal elements in
their old order. But `sort` also changes the order of the caller's array. What the program
saves afterwards is a list by points, and the order of signing up is gone. On the next
evening a tie goes to the wrong player.

A test of the result stays green, and so does the first evening. When a function gets an array,
ask what the caller finds in it afterwards. `players.toSorted(...)` works on a copy and is the whole
repair. With a parameter of type `readonly Player[]` the compiler would have refused `sort`. In
real code such a bug is reported as "the list is sometimes in a strange order".

## 8

verdict: broken
cue: json-round-trip
Infinity is a neat start for a smallest value, as long as it stays in memory. JSON has no
way to write it, so `JSON.stringify` writes `null` and says nothing. `seconds < null`
compares with 0, which is never true for a run. No new member ever gets a personal best.

"Only these two functions write it" makes the `as Runner` look safe, and against strangers
it is. The text still does not hold what went in. Go through the values that JSON cannot
write: Infinity, NaN, undefined, dates, maps. A first test with a runner who already has a
time passes. Here the field could be left out until there is one, and the check then says
what it means: `runner.best === undefined || seconds < runner.best`.

## 9

verdict: fine
cue: text-as-number
`Number` on text from a form is a good reason to stop. An empty text becomes 0, and `1e1`
becomes 10. Neither gets that far here, because the pattern has the last word on what a time
looks like: two digits up to 23, a colon, two digits up to 59, and nothing before or after.

Two more things look odd. `Number("09")` is 9, since a leading zero means nothing special in
text. And `match[1]` may be undefined for the compiler, which `Number` accepts without a
word, but both groups are filled whenever the pattern fits. Midnight gives 0, and the caller
asks for `undefined`, not for something falsy. A check first and a plain conversion after it
is the order to look for.

## 10

verdict: depends
cue: utf16-length
The fact that flips it is which characters the register lets into a name. `slice` and
`padEnd` count UTF-16 units. For Latin letters, with or without an accent that is part of
the letter, a unit is a character, and the line is right. As soon as a team may call itself
"Tigers 🐯", the line comes out too short, or it ends in half an emoji.

The text promises something about characters and the code does something with units, so ask
where the two differ and whether that can get in. Only the register can say. If you cannot
find out, `Intl.Segmenter` counts what a person would call a character and is right in both
cases.
