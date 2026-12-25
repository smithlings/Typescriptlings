# Key

## points.ts:41

kind: problem
also: 40
cue: null-in-sql
The old code asked in TypeScript whether `status` is "void", and `null` is not "void", so those
entries counted. SQL answers the same question in another way: `NULL <> 'void'` is
neither true nor false, and `WHERE` keeps only what is true. All sales from the old till are
gone. A member with 80 points from April and 30 from today has 30.

The comment in the schema says that the column can be empty, and the column has no `NOT NULL`.
That is the sign to look for whenever a condition moves into SQL. `status IS NOT 'void'` counts
the empty ones too. With `NOT NULL` on the column, `<>` would have been right.

## points.ts:42

kind: problem
also: 43, 48
cue: null-in-sql
`SUM` over no rows is `NULL` and not 0. Someone who has just joined shows the card and reads
"You have null points." on the display. The loop started at 0, so nobody had to think about it.

The `as` says that `total` is a number, and the compiler believes it. Without it, the
type of the column allows null and the question comes up while you write. `COALESCE(SUM(points), 0)` answers it,
and SQLite also has `TOTAL`, which gives 0.0. The check in `redeem` works by luck: in JavaScript
`null < 100` is true. `COUNT` needs no such care, since it gives 0 for no rows.

## points.ts:55

kind: problem
also: 52, 54
cue: half-done-write
Two statements belong together, and the second one can fail: a new roll can repeat a code,
and `code` is the primary key. The insert throws, but the 100 points are already gone. The comment
on `redeem` promises that an error means nothing was given, so the waiter takes another card,
and a member with 250 points pays 200 for one lunch.

BEGIN before the first statement, COMMIT after the second and ROLLBACK on an error undo both.
Changing their order helps against the repeated code, but a crash between them would then give a
lunch for nothing. With only one statement no transaction is needed,
because a single statement always happens as a whole.

## points.ts:62

kind: fine
also: 60
cue: untrusted-text
A template with `${}` inside SQL is the picture of an injection, and `sort` does come from
an address. But follow the value: `sort` is only a key for `ORDERS`, and what ends up in the
statement is one of two texts from this file. Anything else gives the oldest first.

A placeholder would not do here. `ORDER BY ?` sorts by a constant value, so the list would stay
unsorted without any error. For names of columns a fixed list is the right tool. A
`Map` is a good choice for it, because a plain object also answers to "constructor".

## points.ts:53

kind: fine
cue: check-then-act
The balance is read, and then something is written that depends on it. Two clicks at once
could both see 100 points, if anything could happen in between. Here nothing can:
`node:sqlite` works without `await`, so `redeem` runs to its end before the next one starts, and
the top of the file says that only this process opens the database.

With a second till on the same file, or a driver that needs `await`, this line would be
the first to look at, and the read would have to move into the transaction as well.

## points.ts:20

kind: style
also: 19
"Oldest" and "newest" are read from the id, which works because SQLite gives a new row a higher id
than all the others. A column with the day of joining would say it better, and the office may want to see
that day sometime. Nobody has asked for it, the order is right, and a new column means a
change to a database in use. It is a fair thing to say over coffee and no reason to hold
back the change, above all beside three problems that take points from people.

## points.test.ts:15

kind: extra
also: 14, 16, 17, 18
cue: weak-test
Every entry in the tests is made by `collect`, which writes "ok", and every member has at least
one. The café has two years of entries that look different. When a change promises that a number
stays the same, ask for a test with the rows that exist: one without a status, and a member
without any row at all. Both would be red.
