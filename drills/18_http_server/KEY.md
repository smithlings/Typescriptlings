# Key

## 1

verdict: fine
cue: blocked-event-loop
A sort inside a loop, in a server: that looks expensive, and there are faster ways to write it.
With 40 stops it means 40 sorts of short lists, a few thousand comparisons in all. That is about
a millisecond at most, a hundred times an hour. No other request will notice.

The form refuses a 41st stop, so it stays that way. A faster version would be longer and would save
nothing that anyone could measure. In real code a colleague will still want to improve it. A
measurement with 40 stops takes a minute and ends the discussion.

## 2

verdict: broken
cue: check-then-act
The new count is written only after ten seconds. Until then every further question of this visitor
reads the old one. Someone who sends fifty questions at once reads 0 fifty times and gets fifty
answers, and afterwards the count is 1.

One process and a `Map` sound safe, and between two awaits they are. But this check stands before an
`await` and the write behind it. The order looks polite, because a question that fails does not
count. Set the count before `ask`, and take one off again if it fails, with a fresh `used.get` in
that line. A visitor with a mouse never triggers this, since the next question comes after the
answer. The people who do are those for whom the limit was made.

## 3

verdict: broken
cue: blocked-event-loop
The comma is optional, so the pattern can cut the word `quick` into one group, or into `qui` and
`ck`, or into five single letters. If the text does not match in the end, the engine tries every
way of cutting before it gives up. Each further letter doubles their number. Forty letters
followed by an exclamation mark keep the process busy for hours, and no other visitor gets an
answer.

All the good inputs match at the first attempt, so the tests are green and quick. The warning
sign is a repetition around another repetition, with nothing between them that has to be there.
`text.split(",")` and a small pattern for each part do the same job in a time that grows with the
length.

## 4

verdict: fine
cue: float-money
The division by 100 makes a decimal number out of money, and that may look like the start of a
problem. It is the end of the calculation, though. The sum is made of whole cents and is exact.
The result of one division is as close to the true value as a `number` can be, and `toFixed(2)`
finds the right two digits again. After that it is text.

The place of the division matters. Whole cents while you calculate, euros only for the eyes of a
reader: that is the usual rule, and this function follows it. In real code the trouble starts
when a helper returns `total / 100` as a number, because the next function will add it to
something.

## 5

verdict: broken
cue: blocked-event-loop
Reading the file really does happen beside the other work. Then comes `JSON.parse`, an ordinary
function that returns only when the last character is done. For three seconds the process does
nothing else, and every visitor who asks for a page in that time waits, once an hour.

The word `async` and the `await` in front of the slow-looking part make the function appear
harmless. They change nothing about the line after them. The parsing could move into a worker thread
or another program, or the file could have one price per line and be read in small pieces. A test
file with ten prices shows nothing.

## 6

verdict: broken
cue: default-sort
These are strings, so a sort without a comparator looks right. But it compares the numbers of the
characters, and not the alphabet. All capital letters come before all small ones, and Ö and Å come
after both. So de Vries stands behind Zimmer, and Özdemir at the very end, where nobody looks for
him.

With names such as Adler and Brandt everything is in order, so a list for a test rarely shows it.
For people, sort with `new Intl.Collator("en").compare` or with `localeCompare`, and name the
language, because the right place for Å depends on it. Sort by the name before you add the phone
number to it.

## 7

verdict: fine
cue: blocked-event-loop
Eight seconds of computing sounds like the worst that can happen to a server. But the computing is
done by another program, in a process of its own, and the system gives it another core. The web
server only waits for it to end, as it waits for a database, and answers other requests
meanwhile. What remains in this process is a split and a filter over the text of one
letter, which takes well under a millisecond.

The two converters keep two of the eight cores busy, and six are left. In real code the missing
limit is the usual mistake: fifty uploads in one minute would start fifty programs. By default
`execFile` also fails if the program prints more than 1 MB, which one letter never does.

## 8

verdict: broken
cue: unbounded-fan-out
There is one `Promise.all` inside another, and the two lengths multiply. Twelve regions with 80
shops are 960 requests at nearly the same time, and the system allows 100. Each list alone looks
harmless, and a run with a single region works.

The fixed number of regions is true and calms the reader at the wrong moment. The question is not
how long this list can get, but how many requests are open when everything is running. The inner
list decides that, and it comes from data. A limit has to stand around the calls to `sales`
themselves, shared by all the regions. A limit inside each region would again be multiplied by
twelve. Often the two levels are in different functions.

## 9

verdict: depends
cue: blocked-event-loop
The open fact is how many readings one customer has. A meter that sends one an hour has 8,760 after
a year, and at ten microseconds each that is 88 ms, just below the limit. A meter that sends one
every ten seconds has more than three million. That is half a minute in which nobody gets a page.

The loop is simple and does nothing twice, so there is no mistake in it to find. Its time is the
number of readings times a constant, and the type does not say the number. Ask the database for the
customer with the most rows before you decide. If it is large, let the database build the averages
once a day, because the past does not change.
