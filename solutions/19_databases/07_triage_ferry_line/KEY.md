# Key

## 1

verdict: fine
cue: untrusted-text
A `${}` inside SQL is worth stopping for every time. Follow the value back to where it comes
from: `column` is one of two words that stand in the source, whatever the visitor writes in the
address. The text from the address is only compared, never joined in. The day, which does come from
outside, goes through a placeholder.

A placeholder would not help for the column. `ORDER BY ?` sorts by a fixed value, which is the
same for every row, so the order would be left to chance. If the code said
`sort ?? "departs_at"` instead, a visitor could write SQL into the address, and this would
be broken.

## 2

verdict: broken
cue: blocked-event-loop
`DatabaseSync` does what its name says. `all` returns the rows and not a promise, so the
process does nothing else until SQLite has them. For six seconds no ticket machine gets an answer,
and each one gives up after three. The `async` in front changes only what the caller
receives.

With a database on another server, the driver would send the query and wait, and the
process would be free in the meantime. So ask where the work is done, and not how long it
takes. In real code, short queries hide this for years, and then the table grows. The
report belongs in a script or a worker with its own connection, or in a table that is filled
at night.

## 3

verdict: depends
cue: repeated-effect
The fact that flips it is whether the table has a unique constraint on `message_id`. With one, the
second message breaks it and is skipped. Without one, there is nothing to ignore: SQLite
writes a second row, and the harbour office counts the money twice.

The words `OR IGNORE` suggest that somebody has thought of the repeat, and it is tempting to stop
there. But they only say what happens when a constraint refuses the row, and the constraint is in
another file. In real code you look for it in the migrations, the files that create and change
the tables, or ask the database itself. It is also worth knowing that `OR IGNORE` skips a row for
other reasons, such as a missing value in a `NOT NULL` column.

## 4

verdict: broken
cue: floating-promise
`work` returns a promise at its first `await`, and `inTransaction` takes that for the result. It
commits right away, with the old place deleted and nothing in its stead. When `reserve` rejects a
second later, the `catch` has long been left, and the passenger has no place at all.

Each function is right by itself, and the types fit, because `T` can be a promise too. Watch
for an async callback given to a function that does something afterwards: commit, close,
stop a clock. Awaiting inside `inTransaction` would not be enough. All requests share one
connection, so their writes would land in this transaction. Reserve first. Then delete and
insert in one transaction, without an `await`.

## 5

verdict: broken
cue: check-then-act
Between reading `free` and writing `free - 1` lies a minute. Everybody who starts to pay in that
minute has read the same number. With one cabin left, all of them get it. With ten left, five
passengers who pay at once leave nine in the table, and four cabins are sold again later.

The database calls are synchronous, and without the `await` this would be right in a single process.
So look for the `await` between the reading and the writing. Writing `cabins = cabins - 1` repairs
the count, but the last cabin still goes to two people, because the check is just as old. The
cabin has to be taken before the payment, in one statement with its check, and given back
when `pay` rejects.

## 6

verdict: fine
cue: check-then-act
Nobody asks first whether there is room, and that looks careless. The question is in the `WHERE`: a
sailing with too little room does not match, no row changes, and the function returns false. The
database does the check and the subtraction as one step, so two lorries cannot both see the same
free metres.

It also goes on working when a second server process shares the database. Two things have to be
right around it. The caller must look at the returned value, because a vehicle that does not fit
raises no error. And the number of a sailing that does not exist gives false as well, so
the message to the driver should not claim more than "not booked".

## 7

verdict: broken
cue: swallowed-error
The insert can fail for more than one reason, and this function knows only one of them. A lorry of 20
metres breaks the other constraint, the clerk reads "already registered" and waves it
through to the ship. A full disk or a table that is locked would look the same.

The normal case and the double entry both work, and those are the two that somebody tries.
When you see a `catch` with an answer in it, count the failures that can end up there.
SQLite says which constraint it was: `errcode` is 2067 for `UNIQUE` and 1555 for `PRIMARY
KEY`. Answer that, and throw the rest.

## 8

verdict: fine
cue: lost-narrowing
The compiler forgets the check inside a callback, because it cannot know when the callback runs. You
can: the text says that `inTransaction` calls it directly. From the check to the last key there is no
`await`, so nobody gets a turn to change the booking, and the `!` is true.

A `!` is a claim, and somebody has to prove it. Here the proof is short, but it is in another function.
`const { cabin } = booking` before the check would need no proof at all, and the compiler would
agree. If `inTransaction` waited for its turn before it called `work`, another
request could clear the cabin in the meantime, and the `!` would be a lie.
