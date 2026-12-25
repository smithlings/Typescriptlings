# Key

## a

cost: 2 minutes
Eleven requests arrived between 9:15:00 and 9:15:04, for eight different routes. All of
them were answered at 9:15:04, within a tenth of a second, with status 200. One of
them is `/health`, which the hosting company calls to see whether the site is up. It took 3.1
seconds.
The first of the eleven took longest, 4.0 seconds: `GET /calendar.ics`. The same picture
is there at 9:45, 11:00 and 14:30, and at a few quarter hours when nobody called.

So the whole server stands still. The log does not say whether it is busy or gone.

## b

cost: half a day
Nothing is slow. The longest query of the day took 90 ms: it loads all 52,000 lessons for
the calendar. During the four seconds after it, no query is logged at all, which is odd for
a busy morning, and easy to overlook in a list that you sorted by duration.

## c

cost: 2 days
About half as many calls come in, still soon after a quarter hour. The site feels better, and
you know no more about the cause than before.

## d

cost: 30 minutes
The copy answers every request, after the same pause of four seconds. One block fills nearly
the whole of the calendar request:

    3,914 ms  renderCalendar   calendar.ts:31
      3,899 ms  (anonymous)    calendar.ts:32

    31:  function renderCalendar(lessons: readonly Lesson[]): string {
    32:    const rows = lessons.map((lesson) => {
    33:      const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Vienna" });
    34:      return `${day.format(lesson.start)} ${lesson.title}`;
    35:    });

A profile gives the line where a function starts. The time of built-in code, such as
`Intl.DateTimeFormat`, is counted in the function that calls it.

## e

cost: a day
You find it in the afternoon, in the 29th handler, and only because you have begun to
count how often each line runs. By then you also have a list of six other things to clean
up, and none of them has anything to do with the calls.

## cause 1

verdict: wrong
A slow query holds up only the pages that wait for it. Which request needs no database, and
was it slow too?

## cause 2

verdict: wrong
When every connection is taken, the requests that need one wait in a queue, and each goes on
when a connection comes back. In what order would they be answered then? And what would
happen to a request that needs no connection?

## cause 3

verdict: right
Node runs your JavaScript on one thread. While `renderCalendar` works through 52,000 lessons
without an await, no other handler can start, not even one that only says "ok". Some
calendar apps fetch the file on the quarter hour, which is where the times of the calls come
from.

Building a date formatter is slow, and this code builds one for each lesson. Made once, above
the `map`, it brings four seconds down to a fraction of one. Storing the finished file for a
few minutes helps as well. In a real service the long step is just as often a
large `JSON.parse`, a `readFileSync` or a regular expression that backtracks, and an async
function around it changes nothing, because it is the work that blocks. To backtrack is to go
back and try another way of cutting up the text. With a repetition inside a repetition, such as
`(a+)+$`, a text that does not match can be cut in so many ways that the search takes hours.

## cause 4

verdict: wrong
A server that starts again would hold up every page at once, and the proxy would hide the
error. So the process is either gone for those four seconds, or there and busy. Which check
can tell one from the other?

## order

moves: a, d
cue: blocked-event-loop
The calls name different pages, so the first question is whether the pages are slow or the
whole process is. The proxy's log answers it in two minutes, because `/health` only answers "ok"
and needs nothing but the server itself. Its 3.1 seconds rule out the database, for the queries and for the
connections. Two causes are left, a busy server and one that restarts, and the profile
tells them apart and names the function. Had `/health` been quick, check b would be worth
its price.

Take the log from the proxy and not from the server. The server starts its clock when the
handler starts, which is after the wait, so its own log says that `/health` took 1 ms. A
second copy only hides the problem.
