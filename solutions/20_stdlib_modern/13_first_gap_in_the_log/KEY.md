# Key

## a

cost: 5 minutes
There are requests in every minute. Between 02:00 and 02:14 there are 61, and all of them have the status 200. They took 40 ms on
average, like the ones before. At 02:05:31 there is a `POST /orders` with a 200.
At 02:14:09 and 02:14:10, two requests got a 502, which means that the proxy could not reach the server. From 02:14:12 on all
is as before.

So the server was awake and did its work, and it was started again at 02:14.

## b

cost: 5 minutes
This is what the folder holds this morning:

    Name                Size     Made                 Last change
    tickets.log         412 kB   today, 02:00:00      today, 09:41:18
    tickets.log.1.gz     96 kB   today, 02:00:01      today, 01:59:58
    tickets.log.2.gz     93 kB   yesterday, 02:00:01  yesterday, 01:59:51

The first line in `tickets.log` is `02:14:12 server started`. The last line in `tickets.log.1.gz` is a request at 01:59:58. So
the file was changed for a new one at 02:00 sharp, and the new one stayed empty for 14 minutes. (`gzip` gives a packed file the
time of the original. That is why the last change is older than the file.)

## c

cost: 5 minutes
At midnight 61% of the disk was in use, at 02:00 62%, at 03:00 61%. It has not been above 70% this year.

## d

cost: 20 minutes, and a night
The next morning you read, among the open connections:

    1w  /srv/theatre/logs/tickets.log.1 (deleted)

The server is writing at 02:05, and the file that it writes to has no name in the folder any more.

## e

cost: 2 hours
Ten of the scripts have nothing to do with it. The eleventh starts at 02:00. It renames `tickets.log` to `tickets.log.1`, makes a new and
empty `tickets.log`, packs the old one with `gzip` and deletes it. Then it makes a copy of the database, which takes 14 minutes, and
starts the server again.

## cause 1

verdict: right
A program that has opened a file holds on to the file and not to its name. At 02:00 a script renames `tickets.log`, packs
it and deletes the original. The server hears nothing of that. Its stream still leads to the old file, so 61 lines went into a file
without a name, and they are gone. No write fails, so no error appears. At 02:14 the server is started again, opens `tickets.log` by its name,
and gets the new file.

The guest has her tickets: the order is in the database. For the log, the server has to open the file again whenever it has been
renamed, or it writes to its standard output and leaves the files to the system. Until then the script can start
the server again right after it has renamed the file, and pack the old one only after that.

## cause 2

verdict: wrong
Then the requests of these 14 minutes would wait, and the proxy would give up on many of them. What did the guests get at that
time, and how fast?

## cause 3

verdict: wrong
Lines that are lost at a new start are the last ones before it. Then the gap would end with the start, and it would begin
when the server last wrote its memory to the disk. A stream passes its lines on within moments. What would have to be the reason that
the gap begins at 02:00 sharp, every night?

## cause 4

verdict: wrong
Then these minutes would be missing everywhere, and no program could have a line for 02:05. Does another
program on this machine have one?

## cause 5

verdict: wrong
A full disk would stop the lines, and freeing some space would let them come back. How much space was free, and how
does the first line after the gap begin?

## order

moves: a, b
cue: swallowed-error
"Nothing in the log" has two meanings: nothing happened, or nobody wrote it down. The log itself cannot tell you which, so ask
somebody else who was there. The proxy answers in five minutes: 61 good answers. That ends the busy server and the clock, and it leaves three
causes in which the lines are lost on their way.

Then look at where the lines should be. The files show two moments: a new file at 02:00, and the first line in
it at 02:14, which is the start of the server. A gap that begins with a new file and ends with a new start belongs to a program that
did not notice the new file. Lost memory would not begin at 02:00 sharp, and a full disk would not wait for the new start.
You can also begin with b. It costs the same, but it is not enough alone: a server that hangs from 02:00 until somebody starts it
again leaves the same two files behind. Then a rules that out.

Check d proves it beyond doubt, and check e finds the script. You will need the script for the repair. But d costs a night, and e costs two
hours in which you read ten scripts that have nothing to do with it. After a and b you know which one to look for: the one that
starts at 02:00.
