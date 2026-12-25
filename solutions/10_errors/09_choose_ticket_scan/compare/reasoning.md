A refused ticket is an ordinary evening at a theatre door, and with a whole class
the check has to go on after it. That fits {a}.

In {a} every scan gives back a value. A list of codes becomes a list of scans, and
the rest is counting. Whoever calls `letIn` sees in its type that it can refuse,
and cannot reach the ticket without asking. A fourth reason would not compile
until it has a text.

{b} throws, and a throw ends whatever is running. So `groupText` needs a `try`
inside the loop, and the line that sends other errors on has to be written a
second time. If somebody forgets that `try`, everything still compiles, and the
first bad ticket stops the whole class. What {b} does better is the start: it is shorter,
and a new reason is one more line.

{b} wins when nobody nearby can do anything about a bad ticket. Take the import
that reads tomorrow's tickets at night: one ticket for the wrong evening means
that the file is wrong, and the import has to stop. A throw does that by itself. With
{a}, somebody has to look at every result, and the one who forgets loads half a
file without a word.

So ask who can act on the failure. If it is the next line of code, return it. If
it is a person who reads the log tomorrow, throw it.
