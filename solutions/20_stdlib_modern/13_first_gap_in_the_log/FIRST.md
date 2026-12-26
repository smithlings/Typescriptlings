# First move: the quiet quarter of an hour

A message from the box office of a theatre. The theatre sells its tickets with its own web server, a single Node program. A
second program, the proxy, stands in front of it: it takes the requests from the internet and hands them on. The server
opens `tickets.log` with `createWriteStream` when it starts, with the flag `"a"`, so it adds to what is there. It writes one
line for each request.

> A guest wanted to buy two tickets last night, at five past two. She closed the page too early, and now she asks whether
> it worked. I wanted to look it up in the log, and there is nothing. Not just for her: between 02:00 and 02:14 there is no line at
> all. I looked at the nights before, and it is always the same, from 02:00 to 02:14. The rest of the
> night looks normal. Nobody here works at that time. Can you find out what happens there?

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. In the log of the proxy, which is already there: the requests of last night from 01:50 to 02:20, with their status and how long they took. (5 minutes)
b. The folder with the logs: name, size and times of each file, and the first and last lines of the two newest. (5 minutes)
c. The free space on the disk last night, hour by hour, from the monitoring. (5 minutes)
d. A small script that writes down tonight, at 02:05, which files the server has open. (20 minutes, and a night)
e. Read everything that is started at night on this machine: eleven scripts by four people. (2 hours)

Causes:

1. The server writes, but into a file that nobody can find any more.
2. A nightly job in the server keeps it so busy that it answers nobody and writes nothing.
3. The server keeps its lines in memory for a while, and they are lost when it is started again.
4. The clock of the machine is put forward at night, so these minutes never exist.
5. The disk is full at night, until something is deleted.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: requests in that time that wait long or get an error, if the server is stuck
Check: a

## Move 2

Expect: a file that ends at 02:00 or one that begins at 02:14, and who made it
Check: b

## Move 3

Expect:
Check:

## Move 4

Expect:
Check:

## Move 5

Expect:
Check:

## Cause

Cause: 1

## Next time
