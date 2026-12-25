# Key

## a

cost: 15 minutes of work, a day
Eleven errors by the evening. All of them have the number 517, and none took longer than 1 ms.
On the same day 640 appointments were saved.

The SQLite documentation has a list of these numbers. 5 is `SQLITE_BUSY`, and 517 is `SQLITE_BUSY_SNAPSHOT`.

## b

cost: half a day of work, a day
You get 37,000 lines, nearly all from the report. A transaction of a desk is open for about 40 ms, and one of the report for 1 ms. At each
of the ten errors, one of a desk and one of another program overlap. There are four more such overlaps, and those did no harm.

## c

cost: 5 minutes, a day
Ten errors on the next day. The desks say that the message comes as quickly as before,
and that pressing the button again helps, also as before.

## d

cost: 5 minutes, and a day without the numbers
One error, and not ten. The staff room asks where its numbers are.

So the report plays a part. You knew that from the date, and one error is left that it cannot have
caused.

## e

cost: 30 minutes
BEGIN
SELECT count(*) FROM appointments WHERE day = ? AND vet = ? the vet has time
(the second program writes a row: works)
INSERT INTO appointments ... error 517, database is locked, 0 ms
ROLLBACK

If the second program writes before the SELECT or after the COMMIT, nothing happens.

## cause 1

verdict: wrong
A desk that has read nothing yet would wait for five seconds and then give up. But one that has already read in the same transaction
gets the error at once, so neither a short time nor a longer `timeout` rules this cause out. The number does: whoever is
kept out by a lock gets 5, however long the lock is held. Which number did you get?

## cause 2

verdict: wrong
That error would come at once, too, and so the time alone does not decide between this cause and another. The number does: an ordinary
lock that somebody else holds has the number 5. Which one did you get?

## cause 3

verdict: right
A plain `BEGIN` takes no lock. With the first `SELECT`, the transaction gets its picture of the database, and in WAL mode it keeps
that picture until it ends. When it then wants to write, and somebody has written in the meantime, the picture is
out of date. SQLite refuses at once, because no waiting makes an old picture new. That is what 517 says.

The code of the desks was always like this. But three desks rarely save in the same moment: that gave an error every few days, and nobody
complained. The report writes every two seconds. For about 30 ms a desk has read and not yet written, so of 640 appointments about ten
have a write of the report in between.

Why did no error have the number 5? A desk gets it if somebody else holds the write lock at the very moment of its `INSERT`, and at once, too:
SQLite lets nobody wait who has already read in the same transaction, because two of them could wait for each other for ever. But
the report holds that lock for one millisecond, and the desk needs thirty. So a write in between is about thirty times as likely.

The repair is one word: `BEGIN IMMEDIATE` takes the write lock before the first `SELECT`. Whoever comes second then waits for some
milliseconds before it has read anything, and for that kind of waiting the five seconds are there. Without a transaction the error goes away as well, and two
desks can give the same hour to two dogs.

## cause 4

verdict: wrong
An open transaction that has written keeps the others out for as long as it is open. The errors would have the number 5. Which
number did you get?

## cause 5

verdict: wrong
A slow disk makes all writes slow, also the ones that work. How long did the 640 good ones take? And would the errors then
come within a millisecond?

## order

moves: a, e
cue: check-then-act
"Database is locked" is one sentence for several situations, and the number and the time tell them apart. 5 after the full waiting time means
that somebody holds a lock for long. 5 at once means that this connection has no waiting time, or that it has read before it writes while somebody
else is writing. 517 always comes at once, and it means that a transaction has read, and wants to write after somebody else did.

After check a only one cause is left. Check e shows it to you with the statements of the program, and it is also the test for
the repair. Checks c and d are quick to do and cost a day each. The report is not at fault. Whoever
switches it off keeps the one error that two desks cause by themselves, and waits for the next program that writes.
