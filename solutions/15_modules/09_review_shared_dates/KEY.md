# Key

## dates/open.ts:8

kind: problem
also: 1, dates/index.ts:2, fees.ts:1
cue: breaking-change
The tablets only want `daysBetween`. But an import runs the whole module, and `dates/index.ts`
brings `open.ts` along, which opens a file as soon as it is loaded. There is no holidays.json on a
tablet, so `fees.ts` stops with ENOENT before anybody can type in a date, on all twelve of them.

The same line stood in `reminders.ts` and did no harm there, because that program needs the holidays
and runs where the file is. What a program may do at its start, a shared module may not. Read the
file at the first call of `isOpen`, or let the caller hand over the list. If `fees.ts` imported
`dates/days.ts` directly, the tills would work again, until somebody writes the shorter import.

## dates/open.ts:9

kind: problem
also: 2, branch.ts:1, reminders.ts:1-2
cue: weak-test
`branch.ts` imports the dates and the dates import `branch.ts`. The job for the reminders loads
`branch.ts` first. Node then runs what `branch.ts` needs before `branch.ts` itself, so this line
asks for a `branch` that does not exist yet: "Cannot access 'branch' before initialization". No
reminder goes out.

The test imports `fees.ts` first. There the circle is entered at the other side, and everything is
green. A circle that works depends on who comes first, and the next import can change that. Take the
closing day as an argument, and the dates know nothing about a shop any more. Reading
`branch.closedOn` inside `isOpen` would also work, and leaves the circle where it is.

## website.ts:4

kind: problem
also: 1, dates/days.ts:5-7, fees.ts:6
cue: loose-type
`daysBetween` has turned its two dates around, and this call still has the old order. `fees.ts` was
changed and this line was not. A ladder that is due in nine days gives -9, so the page says "comes
back today", for every tool that is out. People will drive there for nothing.

Both arguments are a `Date`, so the compiler has no reason to complain, and the only test has the
same day twice, where the order does not matter. When a function moves, move it as it is. If you
want another order, choose another name, such as `daysLate`, or an object with `from` and `to`. Then
each old call stops compiling. In the diff this line is not even marked, because nobody touched it.

## dates/days.ts:1

kind: fine
cue: weak-test
`days.ts` and `open.ts` import from each other, and that is a circle on paper only. `import type` is
gone when the program runs, so Node sees one direction: `open.ts` needs `days.ts`. No order of
loading can break this one.

So do not count arrows between files. Ask what is left of them at run time, and whether a module
uses the other one while it is loading. That is the case for `branch`, and not here. It would be
tidier to keep `Day` in `days.ts`, but nobody gets a wrong date because of it.

## dates/open.ts:18

kind: fine
cue: blocked-event-loop
A loop without a counter that waits for a day to be open looks like one that can run for ever. It
ends as soon as one day is neither a Monday nor in the list, and the list has a few days a year.
After Christmas it takes two or three rounds.

The old code had the same loop, so the change brings no new risk. It would be another matter if a
branch could be closed on all seven days, or if somebody could write into the list from outside.
When you see such a loop, look for the thing that has to happen for it to end, and ask who controls
it.

## dates/index.ts:1

kind: style
A file that only passes on what others export is a matter of taste. It gives callers one address to
import from. The price here is that whoever wants one function loads everything, but the damage
comes from the module that does something when it is loaded, not from this line.

## branch.ts:8

kind: style
Asking twice for the same day is a little waste, and comparing two dates with `===` works because
`nextOpenDay` gives back the very same object if the shop is open. A name for the result would read
better. The sign is right.
