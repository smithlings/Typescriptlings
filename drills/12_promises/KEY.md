# Key

## 1

verdict: fine
cue: sequential-awaits
Two awaits in a row look like time that could be saved. The second call needs `account.id`,
though, and that only exists when the first answer is there. No `Promise.all` can start a request
whose argument is not known yet. The page takes about 400 ms, and it has a second.

Look at the arguments of the second call. If one of them comes from the first result, the order
is part of the work. If the wait ever becomes too long, the way out is a different request, one
that takes the customer number and returns both. That is a change to the service and not to this
function. In real code such a chain grows by one link at a time, and nobody notices when it has
five.

## 2

verdict: broken
cue: lost-narrowing
`queue[0]` is a place and not an order. While `send` is waiting, a waiter puts an order for a
child at the front. Then the log names the wrong table, and `shift` removes the order that was
never sent. The child gets nothing, and the first order is still in the queue and is cooked a
second time.

The compiler remembers the check of `queue[0]` even after the `await`, so the line with the log
compiles without a `!`. That looks like proof that the value is the same. Take the order out
before the wait, with `const order = queue.shift()`, and put it back if `send` fails. With an empty
kitchen and one waiter all goes well, so this is found on a Saturday evening.

## 3

verdict: broken
cue: sequential-awaits
The array is built before `Promise.all` is called, and building it runs into the first `await`.
So the lifts are asked for only when the weather is there, and the snow only after the lifts. By
the time `Promise.all` starts, it receives three finished values and has nothing left to do. The
page takes 1.8 seconds.

The name `Promise.all` makes people stop reading. It does not start anything, it only waits for
what is already running. The calls start the work, so the calls must stand in the array without
`await`. The result has the same values and the same types either way, so neither the compiler nor
an ordinary test complains. Only a test that counts the open requests, or a stopwatch, shows it.

## 4

verdict: fine
cue: default-sort
The codes contain numbers, and numbers in text are what a sort without a comparator gets wrong. It
does not here, since each number always fills two digits: 03 comes before 12, as it should. The
letter comes first in the text and also first in the walk. The number of pieces
only counts for two items in the same place, where the order does not matter.

What makes it safe is the scanner, which lets no other form in. If the
warehouse gets a hundredth aisle, `B100-01` would sort between `B10-01` and `B11-01`, and people
would walk back and forth. So the digits are a limit, and it is good to know where it is written
down.

## 5

verdict: depends
cue: sequential-awaits
One after the other, 1,500 invoices at four seconds take 100 minutes, so the last file is there at
3:40. The open fact is when the printing house picks up the folder. If it comes at 6:00, this loop
is fine: it is simple, it uses few resources, and nobody waits for it. If it comes at 3:00, some
600 invoices are not printed.

An `await` in a loop is only a loss if somebody misses the time. The invoices do not need each
other, so ten at once would be possible, and it would add code that has to be right
as well. So multiply first, then ask who waits. Write the answer next to the loop.

## 6

verdict: fine
cue: lost-narrowing
A property is checked, then comes an `await`, and then the property is used. That order is worth a
stop. But `fetchFlat` makes a new object for each call and keeps none, and this function passes only
a string to `print`. Nobody outside these lines can reach `flat`.

The contact person may change on the server in those seconds. The office then gets the person who
was right when the letter was started, and the address comes from the same moment, so the two fit
together. Loading the flat again after `print` would give a newer name for the price of a second
request, and nobody asked for that. In real code, look into `fetchFlat` from time to time. It can
change without a change to this function.

## 7

verdict: broken
cue: sequential-awaits
`Promise.all` starts all the steps at once, each on its own connection, and the server may finish
them in any order. "Add a column to rooms" can arrive before the table exists, and then it fails.
The other steps go on all the same, so the database ends up somewhere in between.

`Promise.all` keeps the order of the results and says nothing about the order of the work, and
the two are easily mixed up. Here each step builds on the ones before it, so this needs the plain
loop with an `await` in it, even if it looks slow. On the author's machine only the newest step
was missing, and a list with one element has no order. Ask what happens if the last call
finishes first.

## 8

verdict: depends
cue: floating-promise
The open fact is what `count` does when the statistics server is down. If it catches the failure
itself, nothing is wrong here: the visitor gets the page at once, and the visit is not counted, as
agreed. If it lets the promise reject, nobody handles the rejection, and Node ends the process. All
visitors lose the website, because of a number that does not matter.

`void` only says that nobody waits on purpose. It does not handle anything. Its type is
`Promise<void>` either way, so you have to open the other file and look for a `catch`. In real code
the two halves are often written by two people, and each believes that the other one took care of it. A
`.catch` right here would settle it.
