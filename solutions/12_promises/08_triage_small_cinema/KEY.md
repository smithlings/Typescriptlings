# Key

## 1

verdict: broken
cue: floating-promise
An async function returns a promise, and `filter` does not wait. It looks at the promise itself,
which counts as true whatever the answer will be, so everybody is on the list.

The `await` inside looks like proof that somebody waited. It only makes the callback wait, not
`filter`. The compiler agrees as well, because `filter` accepts any value from its callback. If
the callback returned a plain boolean, the line would be right. To repair it, get all the
answers first with `Promise.all`, then filter by them. In real code the same thing
happens with `some`, `find` and `sort`, and it is worst where the question is "may this
person do that?", because the answer is always yes.

## 2

verdict: fine
cue: check-then-act
An async function runs like any other until its first `await`. The check and the `set` are both
before it, so no other request gets a turn in between. The second guest finds the seat taken.

The word `async` and two clicks at the same moment suggest a race, and it pays to look. Find the
awaits, and see whether one stands between the reading and the writing. If the mail went out
first and the seat was marked afterwards, both guests would get it. A second server
process would break it too, because each would have its own map. In real code the
map becomes a table one day, the check gets an `await`, and the order that was safe is
not safe any more.

## 3

verdict: broken
cue: leftover-listener
`Promise.race` gives the answer after 100 ms, and the programme is printed. But the timer is still
running, and Node does not end while a timer is waiting. The tool sits there for a minute
after its work is done.

A race picks a winner, and it does not stop the losers. Ask what each of them leaves behind: a
timer, an open request, a listener. Keeping the timer in a variable and calling `clearTimeout`
in a `finally` makes this right. In a server that runs for months, one timer of a minute would
hardly matter, until thousands of requests each leave one. In real code this is the
script that "hangs at the end", and the usual cure, `process.exit()`, cuts off
output that is still being written.

## 4

verdict: depends
cue: unbounded-fan-out
The fact that flips it is the limit of the service. All 180 requests start together. If the service
takes 200 at once, everybody gets a mail within a second. If it takes 50, the rest are
refused, and those guests stand in front of a closed door.

Two numbers decide this kind of line: how long the list can get, and how much the other side takes
at once. The text gives only the first. `Promise.all` over data deserves the question each time,
and a short list is not an answer by itself. In real code the limit is in the documentation of the
service, often per second instead of at once, and it shows up as status 429.

## 5

verdict: fine
cue: swallowed-error
`allSettled` waits for every answer, and `flatMap` keeps the ones that arrived. The rejected
results disappear here, which is what the text asks for, and the reason for each has been
written down by the `load` that failed.

A failure that vanishes without a trace is worth stopping for. Ask two things: does the person at
the end get something true, and can somebody find out later what went wrong? Both are given.
Without the log, a cinema could be missing for months. If the page added up ticket sales instead,
leaving one out would give a wrong total, and this would be broken. With `Promise.all`, one cinema
without a connection would empty the whole page.

## 6

verdict: broken
cue: lost-narrowing
The check is true at the moment it runs. Then the function waits for two minutes, the manager
takes the film off, and `hall.film.title` reads a property of null. The function throws, and the
sign stays empty.

The compiler says nothing. It forgets what a check found out when a callback uses the value, but
not when there is an `await` in between. So an `await` between a check and its use is a place
where you have to think for it. If nobody could change `hall` during those two minutes, the
code would be right. Reading `hall.film` into a `const` before the check would stop the exception,
but then the sign would announce a film that is not shown, so here the check belongs after the
wait.

## 7

verdict: broken
cue: floating-promise
When the server is down, `await api.title(film)` throws and the function is over. The promise in
`seats` rejects as well, and nobody is left to hear it. Node treats that as an unhandled
rejection and ends the process, so one bad minute takes the whole website down.

Every promise here has an `await`, which is why it looks complete. Ask what happens on the way
between the start and the `await`: can the function leave before it gets there? `Promise.all`
listens to both from the beginning and makes this right. If neither request could fail, the code
would be fine as it is. In real code it comes back as "our server restarts whenever the other one is down".

## 8

verdict: depends
cue: lost-this
The fact that flips it is whether `addressOf` uses `this`. `map` calls it as a plain function, without
`posters` in front. A method of a class that reads its own fields fails on the first
film. A function that needs nothing but the id works, and so does one that was
bound to its object.

The interface does not tell you. It says what goes in and what comes out, and `this` is not part of
that. `(film) => posters.addressOf(film)` is right in all these cases, and nobody has to know. In
real code the short form can work for years, until a new version of the package turns plain
functions into a class.

## 9

verdict: fine
cue: sequential-awaits
Each answer decides whether there is a next question at all. Asking all the cinemas at once would be
faster, and it would hold a seat in every one of them for a single guest.

An `await` in a loop often means that somebody waits for things that could happen together. The test
is whether the next step needs the result of the one before. Here it does, because of the
`return` in the middle and because `reserve` changes something. If it only answered "is there a
seat?", asking everybody at once would be safe, and with ten cinemas much quicker. In real
code this shape is common for a list of servers to try in order.

## 10

verdict: broken
cue: blocked-event-loop
`async` changes what the function returns, and not where it runs. There is no `await` in the loop, so
JavaScript works through all 200,000 plans in one go. That takes four seconds, and nobody can buy
a ticket until it is over.

Multiply the two numbers in the text, and ask what else the process has to do meanwhile. Waiting for
a server or a disk leaves room for others, and calculating does not. In a program of its own, or in
a worker thread, which is a second JavaScript engine in the same process, the loop would be
fine. In real code it is more often a big report, a password hash or a huge
`JSON.parse`, and every page is slow at the same moment.
