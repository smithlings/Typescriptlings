# Key

## 1

verdict: broken
cue: text-as-number
Everything in the environment is text, and `Boolean` of a text asks only whether it is empty.
"false" has five characters, so it becomes true, and the old printer gets jobs that it cannot
print.

Much of this function is done well. It reads the variables in one place, names the one that
is missing, and freezes the result, so it is easy to read the last line too quickly. Try
each setting with the value that somebody really writes: "false", "0", "no". `duplex ===
"true"` would be right for this branch, and it is better still to throw for anything that is
neither "true" nor "false". In real code the wrong branch is often the one that nobody on
the team has at home.

## 2

verdict: fine
cue: repeated-effect
A restart between `write` and `done` runs the whole job a second time. That is allowed here, because
the second run ends where the first one did: the same name, the same content, one file. It
also repairs a file that was only half written.

Calling `done` first would look safer and lose invoices, since a restart in between would leave
nobody to write the file. So work that may be repeated comes first, and the tick on the list comes
last. The name makes the difference. With a number that goes up by one for each run, or
with the current time in the file name, the accountant would find two invoices for some of the
jobs.

## 3

verdict: depends
cue: leftover-listener
The fact that flips it is how long the `printer` object lives. If the other module makes one for each
page view, it goes away together with the page, and the listener with it. If there is one for the
whole server, every page view leaves a listener behind. After a day, each printed page calls thousands of them for nothing.

The code cannot tell you, because the object is passed in, and that is good design. But
a function that does not know the lifetime can still be safe: it returns a way to stop, or takes an
`AbortSignal`. In real code
Node prints a warning at the eleventh listener, and people raise the limit
instead of asking where the other ten came from.

## 4

verdict: fine
cue: blocked-event-loop
`readFileSync` in a loop is the kind of line that people reject on sight. Look at the moment
when it runs: once, before the server listens. Nobody can have sent a request yet, so the
only thing that waits is the start, for a fraction of a second.

It has an advantage as well. When a file cannot be read, the error stops the start with a clear
message, and the old version keeps running. An async version with a forgotten `await` could begin
to answer with an empty map. If customers could upload a letterhead while the program runs, the
map would be out of date until the next restart, and that would be the
problem, not the reading.

## 5

verdict: broken
cue: check-then-act
Two teachers order at the same moment. Both load 100.00, one saves 70.00 and the other 80.00, and the
later one stays. One of the two orders was free.

The shape is good: the rule is a pure function that you can test with a table, and the shell around it
only loads and saves. Every test of `charge` passes, because the fault is not in the
rule. It is in the time between the load and the save. Whenever you see load, decide, save, ask
who else may save in the meantime. A version number in the row helps: `save` writes only
if the number is still the one that was loaded, and otherwise the whole step runs
again. The pure function can stay as it is.

## 6

verdict: fine
cue: lost-this
`Date.now` is passed on without parentheses, and that is right twice. It hands over the clock and
not the time, so each call of `works` asks for the current moment, however long ago the object
was made. And `Date.now` never looks at `this`, so it does not mind being called through
another object.

That second point is worth checking for every function that is passed on by name. The functions of
`Date`, `Math` and `Number` do without `this`, while methods of a class with private fields do not.
With `now: number = Date.now()` instead, time would stand still from the start of the server, and
links would never expire.

## 7

verdict: depends
cue: breaking-change
The fact that flips it is who reads this address. If only the page in the same repository
does, the compiler has found every place, and the new name is a gain. If the programs of the
large customers ask for a quote here too, they still read `total`, get undefined, and nobody
has told them.

`Quote` looks like a type of our own, and it is one until `Response.json` sends it out. The compiler
and the tests see only what is in the repository, so their green light covers one half of the
question. The log of the server shows who else calls. In real code, a type for the
answer that is separate from the inner one lets you rename as much as you like.

## 8

verdict: broken
cue: blocked-event-loop
A hash is a calculation, and `Sync` means that the calling thread does it. Forty of them, 300 ms each,
keep the only thread busy for twelve seconds. Everybody who opens any other page in that time waits,
although they have already signed in.

The slowness is wanted, and that hides the fault: the hash should take long, and the others should not
have to wait for it. `scrypt` without `Sync` takes just as long and does the work on one of
Node's helper threads, of which there are four unless you change that. Moving the function to
another layer would not help, nor does the `async` in front of it.
