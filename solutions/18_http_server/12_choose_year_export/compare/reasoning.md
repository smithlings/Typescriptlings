Both designs need work, and both end as the same program.

{a} loses its one answer. It comes after four minutes, and the proxy has long given up.
Nothing can be kept but the CSV: {a} gets jobs, states and a second address, and the page of
the office has to learn to ask again.

{b} has paid for all that already. What it loses is its `Map`. A job in the memory of one
server is unknown to the other, so every second question for the file would get a 404. The
jobs move into the shared store, and the two addresses stay as they are.

One thing is still open. When a server is restarted in the middle of a file, the job says
"working" for ever. In production it needs the time when it began, and somebody who calls it failed after
ten minutes.

Now take only half of the change: two servers, and still three seconds. Then {a} needs no change at
all. Each request brings what it needs and leaves nothing behind, so any server can answer
it, also after a restart. {b} would need the shared store for a file that is ready before the
office has looked up. For the school as it was, {a} was the better program, and "it could take longer
one day" was no reason to write {b}.

So there are two questions. How long will the caller, and everything between you, wait
for an answer? And what does the server have to remember between two requests? The first one
can force you to {b}. The second one says what that costs.
