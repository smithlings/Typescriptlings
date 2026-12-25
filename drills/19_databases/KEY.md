# Key

## 1

verdict: fine
cue: check-then-act
The check comes first and the insert later, and the other process can insert the same name between
them. Here that does no harm, because the check does not carry the rule. The `UNIQUE` in
the table does, and the database applies it to every insert, whichever process sends it. The
second person gets an error with the code 2067, and the function turns it into the same sentence.

The `SELECT` is then only a shortcut and could be deleted. It saves a failed insert when the name is
long taken. In real code the catch often treats every error as "taken", and then a full disk looks
like a popular name.

## 2

verdict: broken
cue: check-then-act
The `UPDATE` is written with care: `AND guest IS NULL` makes sure that a code never changes its
owner. If the other process was quicker, the statement changes no row. But the function does not
ask. It returns true all the same, and the café gives out a second coffee.

The table is always right here, so a look at the data afterwards shows nothing. Only the answer is
wrong. `run` returns `changes`, the number of changed rows, and `return changes === 1` is all that
is missing. The `SELECT` can then go. When a condition stands in the `WHERE`, look for the line that
finds out whether it applied. A result of `run` that nobody uses is a good place to stop.

## 3

verdict: fine
cue: blocked-event-loop
Two calls with `Sync` in their name and a loop over a large file would be a serious problem in a
server. This is a script that does one thing and ends. Nobody sends it a request, so there is
nobody to keep waiting. The simple form is the right one, and an `await` at each step would not make
the labels appear any earlier.

"Never use the Sync functions" is a rule for processes that have something else to do. The first
question is therefore what else runs in this one. 80 MB of text also fits into memory without
trouble. Files a hundred times as large would have to be read line by line.

## 4

verdict: broken
cue: check-then-act
The two statements are separate, and the other process can run between them. Both read the same
highest number, both add one, and two customers get invoice 1042. With several invoices per second
on each side this will happen in December, and the table accepts it without a word.

Put the calculation into the `INSERT` itself, with
`INSERT INTO invoices ... SELECT max(number) + 1 ...`, because SQLite lets only one statement write
at a time. And add a `UNIQUE` on `number`, so that the rule is in the table and not only in the
code. An automatic key would not do, since SQLite does not promise numbers without gaps.

## 5

verdict: broken
cue: default-sort
Without a comparator every element becomes text first, and a `Date` becomes something like
`Fri Jan 08 2027 20:00:00`. The text starts with the weekday, so all Fridays come first, then
Mondays, and Wednesdays come last. The page shows three concerts, but not the next three.

`<` works on two dates, since it turns them into numbers, and that makes people expect the same
from a sort. The compiler has no objection, because any array may be sorted like this. Use
`(a, b) => a.getTime() - b.getTime()`. The result is a list of real concerts, so nobody sees
an error. A visitor only wonders why there is nothing on this weekend. It is worth asking what
`String(value)` gives for one element.

## 6

verdict: fine
cue: check-then-act
The code reads a number, calculates in JavaScript and writes the result, which is the classic way
to lose an update. For that, someone else has to write between the two statements. `get` and `run`
of `node:sqlite` return their result directly, and there is no `await`, so the function
runs from the first line to the last without a break. The other reports wait until it has returned,
and no other program writes to the file.

One `UPDATE` with `min(points + ?, 500)` would do the same work. It is shorter, and the reader does
not have to think about the order of events at all, so it is the better habit. That is a remark for
a review and not a bug.

## 7

verdict: broken
cue: check-then-act
A transaction belongs to a connection and not to a request. During `await mayWork()` a second swap
starts on the same connection. SQLite allows no transaction inside another, so its `BEGIN` fails.
This `BEGIN` stands outside the `try`, so only the second nurse sees an error. Every other write
that uses `db` in that second has a bigger problem: it lands in the open transaction and disappears
if the swap is refused.

`BEGIN IMMEDIATE` keeps other connections out, and that is why the code looks well protected. Here
there is only one. Ask `mayWork` first, and then run the transaction from `BEGIN` to `COMMIT`
without an `await`.

## 8

verdict: depends
cue: null-in-sql
The open fact is what `pier` holds for a boat at sea. If it is a text, such as "" or "sea", that
text differs from the closed pier, and the owner gets the letter. If it is NULL, the comparison
gives NULL and not true, so the row is left out. Nobody sees an error, and a few owners hear nothing.

The text names the columns and says nothing about their contents. The answer is in the `CREATE TABLE`:
with `NOT NULL` behind `pier` the query is safe. Without it, ask the table how many rows have no
pier. `pier IS NOT ?` finds the owners in both cases, and it is worth a word in a review. In real code
the missing rows are noticed by the person who did not get the letter.
