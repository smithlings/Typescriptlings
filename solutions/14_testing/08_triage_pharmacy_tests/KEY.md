# Key

## 1

verdict: broken
cue: weak-test
The test looks only at what is on the list. A version of `toOrder` that forgets the insulin, because
`0` counts as "no number", passes. So does one that always gives an empty list: the loop has
nothing to do, and a test without a single failed assertion is green.

The assertion itself is a good one, for the opposite mistake. It finds a medicine that nobody
needs. For the promise here, compare the whole result with a list worked out by hand:
`["Ibuprofen 400", "Insulin pens"]`. That finds a missing name, one too many, and a wrong one. In
real test files, look first at every `for` and `forEach` over a result, and ask what
happens when the result is empty.

## 2

verdict: fine
cue: weak-test
Dates that are long over look like something to clean up. They would be, if `sellable` asked the
real clock: then the test had turned red on 1 April 2026, on its own. Here the test brings the
clock, so the pack is as fresh today as it was then.

It also stands in the right place. The rule says "up to and including", and the two days next to
that line are both here. A `<` where `<=` belongs turns the first assertion red. A date far away on
either side would let that mistake through.

## 3

verdict: depends
cue: weak-test
The fact that flips it is whether `npm test` passes `--test-update-snapshots`. Without it, any change of
the page is a red test, down to a single space. With it, every run saves what it sees and is
content, so the test can never fail again.

That option gets into a script more easily than it sounds. Somebody is tired of updating the
file by hand, and the green build looks like a success. In real code, look into `package.json` and the
file of the build server first. Then look at the last changes to the snapshot file:
when it changes in every second commit, people have stopped reading it, and a
few direct assertions about the page would say more.

## 4

verdict: broken
cue: floating-promise
`isReserved` gives a promise, and nobody waits for it. `assert.ok` asks whether its argument is
truthy, and a promise always is, also one that will say `false` a moment later. So the desk may forget
every customer, and this test stays green.

The `await` one line above makes it look as if waiting had been taken care of. The compiler does not help
either: `assert.ok` accepts a value of any type. `assert.equal(await desk.isReserved("p7"), true)` is a habit
that protects you, because without the `await` it compares a promise with `true` and fails at once. Many
prefer it to `ok` for exactly this reason.

## 5

verdict: fine
cue: weak-test
"One assertion for each test" is a rule that many teams have, and this test breaks it six times. The
reason behind the rule is a different one: a red test should tell you what is wrong. Here there is one
event, one result, and each line names the value that it checks.

All six values were worked out by hand, and none repeats a value from before the delivery by accident,
apart from the name and the date, which have to stay. The price of this form is small: the first wrong
value stops the test, and you see the others one after the other. Six tests with the same first two lines
would cost more to read. Two different events in one test would be a reason to split it.

## 6

verdict: broken
cue: unchecked-outside-data
The fake is nicer than the real service. It sends the number 40, and the wholesaler sends the text
`"40"`. With a text, `12 + delivery.pieces` is `"1240"`, and the shelf holds more than a thousand packs.
The test has never seen such an answer.

The interface has the same mistake, so the compiler agrees with both. That is how it usually happens: the same
person writes the type and the fake, from the same wrong idea. Take the answer of a fake from the
service itself. Copy a real one into the test as text, and let the program read it with the code that reads the
real one. A fake is right when it makes the same trouble as the original.

## 7

verdict: fine
cue: default-sort
Sorting a result before the comparison looks like bending it until it fits. It would be, if the order were
part of the promise: a list for the counter that should start with the most urgent pack needs a test
that sees the order. Here the function says that there is none. A test that insists on the order of today
turns red when somebody makes the function faster, and nothing is wrong then.

Sorting takes away the order and nothing else. A missing pack, an extra one and one that is there twice
are still found. `toSorted()` without a comparator compares texts, and the ids are texts. The four dates
are chosen well too: yesterday, today, day 30 and day 31.

## 8

verdict: depends
cue: floating-promise
The fact that flips it is what `testStore` does. If it keeps the sales in memory and its promises are
done at once, the sale is saved before any timer can fire. Then the 5 ms could be 0, and the test
is as reliable as any other. If it writes to a file or a database, the test bets that 5 ms are enough. On
a busy server they sometimes are not, and it turns red although every sale is saved.

So a timer in a test is a question, not a verdict: what exactly does it wait for? When the answer is "for something
that takes time", let the code hand out what the test can wait for. `sell` could return `{ saved: Promise<void> }`, and the
till would ignore it. In real code read `testStore`, and be careful: what is in memory today may be a database next year.

## 9

verdict: broken
cue: shared-mutation
The 37 in the second test is 40 less 3, and the 40 comes from the first. Run alone, it sells three pieces
from an empty shelf and turns red, although `sell` is right. The other way round is worse: a third
test at the top that also receives something turns both red, and the message points at code that nobody has changed.

One `Shelf` for all tests is what they share. A new shelf in each test, with its own delivery, costs one line. A
small function such as `shelfWith("Ibuprofen 400", 40)` keeps it short and shows the number next to the one that
is expected. With a database it is the same question with more work: who puts the rows in, and who takes them out?
