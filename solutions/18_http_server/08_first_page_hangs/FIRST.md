# First move: the page hangs, then it is fine

A message from the office of a swimming school, which takes bookings on its own website.
The site runs on one Node server with a database. A proxy stands in front of it. When it
cannot reach the server, it holds on to the visit and passes it on a little later. The
server keeps a few connections to the database open and shares them between requests, which
is called a connection pool.

> Parents keep telling us that the website hangs. They click, nothing happens for about
> four seconds, and then the page is there. The next click is fast again. It is not always
> the same page: yesterday it was the timetable, the login and the price list. When I try
> it myself, it nearly always works. The calls yesterday came at 9:15, 9:45, 11:00 and
> 14:30. There is never an error message. Can you find out what it is?

You can run any of these checks. They do not cost the same, and one check can decide what
the next one is worth.

Checks:

a. Look at yesterday's log from the proxy, which is already there: the route, the status and the duration of every request. (2 minutes)
b. Log every database query with its duration, deploy that, and wait for the next calls. (half a day)
c. Run two copies of the server behind the proxy and count the calls that still come in. (2 days)
d. Start a copy of the server, with a copy of the data, using `node --cpu-prof`. Send it the page requests from around 9:15, stop it, and open the profile. A CPU profile shows how much time the process spent in each function. (30 minutes)
e. Read the handlers of all 34 routes. (a day)

Causes:

1. A slow query (a question to the database) holds up the pages that need it.
2. All connections in the pool are taken at busy moments, and requests queue for one.
3. One request keeps the process busy with a long calculation, and all the others wait.
4. The server crashes now and then, and takes four seconds to start again.

Before each move, write what you expect to see. Then write the letter of one check, and
the runner shows what it returns. Take as many moves as you need, and name the cause
when you are sure.

## Move 1

Expect: the slow requests all need the database, and the others are quick in the same seconds
Check: a

## Move 2

Expect: one function fills those four seconds, or the server stops and starts again
Check: d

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

Cause: 3

## Next time
