# Key

## 1

verdict: broken
cue: default-sort
`toSorted()` compares text from the left, one character at a time. "1" comes before "6", so
the order for 10:15 stands above the one for 6:30, and the baker reads the wrong one first.

What gives it away is a sort without a comparator on text that has numbers in it. Look at
two real values with a different number of digits. If the till wrote `06:30`, with a
leading zero, the same line would be right, because then every position in the text
means the same thing. The copy that `toSorted` makes is fine and has nothing to do with it.
In real code this passes every test written with times between 10:00 and 18:00.

## 2

verdict: fine
cue: zero-or-absent
`indexOf` gives 0 for the first ticket, 0 counts as false, and "Your turn" is what the first
customer should read. For everyone else, the index is the number of people ahead.

A truthiness check on an index is usually a bug, because people write it to ask "was it
found?". Not found is -1, which counts as true, and the first place is 0, which counts as
false, so that question gets two wrong answers. Here the question is a different one: is
anybody ahead? If the screen could ask about a ticket that has left the queue, it would
print "-1 before you". Real code is easier to trust when it says `ahead === 0`, even
though the result is the same.

## 3

verdict: fine
cue: lost-narrowing
The check rules out null, and `filter` calls its function before the next line runs. Nothing
can change `day.special` in between, so the `!` is true.

The compiler does not know when `filter` calls the function. For all it can tell, the
callback runs tomorrow, so it forgets what the check found out about a property that can
change. That is why the `!` is there, and why one inside a callback deserves a look. If the
callback ran later, in a timer or on a click, somebody could have removed the special
by then. Most real code avoids the question: `const { special } = day` before the
check keeps the narrowing, and the `!` disappears.

## 4

verdict: broken
cue: shared-mutation
The `[]` inside `fill([])` is made once, and all seven places get that one array. An order for
Monday is pushed into it and appears on every day of the week.

The line reads like "seven empty lists". Ask how often the brackets
run. In `Array.from({ length: 7 }, () => [])` they are inside a function that is called
once per day, so there are seven arrays. `fill` with a number or a string is harmless,
because nobody can change those in place, only replace them. In real code the same thing
happens with rows of a grid or a table of counters, and a test with a single order that
looks only at Monday stays green.

## 5

verdict: depends
cue: silenced-undefined
The fact that flips it is what happens to open orders when a bread leaves the list. If the
office keeps it there until the last order is picked up, `find` always finds it and the `!`
is right. If it can leave earlier, `find` gives undefined, and reading `grams` throws on the
morning when the customer comes.

The `!` tells the compiler that somebody has thought about this. The code does not show
who, or what they found out. So look for the rule that makes it true, and if there is
one, write it down next to the `!`. In real code this appears wherever a list
of ids outlives the list they point to, and deleted entries are the usual reason.

## 6

verdict: broken
cue: lost-this
`printer.label` without parentheses takes the function out of the object. `map` calls it as an
ordinary function, `this` is undefined there, and reading `shop` throws a TypeError for
the first bread.

`this` is decided by the call and not by where the function was written, so look for a dot
and a pair of parentheses at the same place. `breads.map((b) => printer.label(b))` has
both. If `label` did not use `this`, passing it on would be harmless. The compiler accepts
the line as it stands, which is why it reaches production. In real code it is often a
method of a logger or a client that is handed to `map`, to `then` or to an event, and
it fails far from the line that is wrong.

## 7

verdict: fine
cue: shared-mutation
`sort` changes the array it is called on, but that array is the one `filter` made a moment ago.
Nobody else has it, so the order of the shelf stays as it was.

The cue is right to stop you: a `sort` on an array that came in as a parameter would
rearrange the second half of the report. So ask who made the array. If someone deletes the
`filter` one day, the chain sorts the caller's array. The compiler would complain
here, because the parameter is `readonly`, and it would stay silent if it were not. Real
code uses `toSorted` even where a copy exists already, to save the next reader the
question.

## 8

verdict: broken
cue: utf16-length
`slice` counts the units that JavaScript stores text in, and an emoji takes two of them or
more. "Happy birthday, Mia" and a cake emoji are 20 characters to a person and 21 units, so
the cut goes through the middle of the cake and leaves a broken sign.

Two things in the text above the code give it away: people type this, and they do it on
phones. `Intl.Segmenter` counts the way people do. For an order number or an ISO
date, `slice` is right, because each character there is one unit. In real code this
hits display names, previews and text messages, and it is reported as "a strange
question mark at the end".

## 9

verdict: fine
cue: float-money
Adding 0.1 and 0.2 gives 0.30000000000000004, and a long list collects more of these tiny
errors. They stay far below a tenth of a gram for a few hundred sacks, and the slip shows
one decimal. The exact total has one decimal as well, so rounding always lands on it.

Fractions in a sum are worth a look, and the question is what happens to the result. Here
it is only read. If the code compared it with a delivery note using `===`, or carried
it over into the next month, the error would matter. Money is different for a second
reason: people check it to the cent, so real code counts it in whole cents from the
start.
