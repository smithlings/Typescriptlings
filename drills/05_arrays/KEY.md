# Key

## 1

verdict: broken
cue: default-sort
The versions are compared as text, one character after another. In `1.10.0` and `1.9.0` the first
difference is `1` against `9`, so `1.10.0` comes first, and the tool goes on saying that 1.9.0 is
the latest. After sixty releases the middle number passed nine long ago.

It works for years while every part has one digit, and it breaks on an ordinary release day without
a change to this code. The dots make it look like a decimal number, and it is not one. Split at the
dots and compare the parts as numbers, or use the comparison of a semver library. A test with 1.2.0
and 1.3.0 would not have found this.

## 2

verdict: broken
cue: lost-narrowing
After the check, the compiler takes `basket.voucher` for an object, and it keeps this belief across
the call of `recalculate`. The function has been handed the basket and may change it. For one
basket in thirty it does, and the last line reads `code` of `null` and throws a TypeError.

There is no `await` and no callback, so the lines run straight through, and that feels safe.
But an ordinary call is enough to change an object that both sides can reach. Read the voucher
after `recalculate`, and check it there. A `const` before the call would stop the crash, and the
message would then name a voucher that no longer counts.

## 3

verdict: fine
cue: default-sort
These are numbers, and `toSorted()` without a comparator compares them as text. That is the classic
mistake with this method. But for the years from 1947 to 2026 the two orders are the same. The text
is compared from the left, so the century decides first, then the decade, then the year. The list is
right.

A comparator, `(a, b) => a - b`, would still be a kind thing to do, because the next reader then has
nothing to work out. That is a matter of style and not a bug. In real code, a comment would do as
well: the interface says only `number`, and the reader has to know something about wine to see that
nothing can go wrong.

## 4

verdict: depends
cue: shared-mutation
The open fact is whether `history` returns its own array or a new one. `reverse()` turns the array
round in place. If `history` makes a copy for each call, only the copy is turned, and every visitor
sees the right page. If it hands out the array in which it collects the songs, the first visitor
sees the right list, and the second one sees the ten oldest songs.

The type is `string[]` for both. Look at the `return` in `history`: the name of a variable means
trouble, and a spread or a `filter` makes a new array. `toReversed()` leaves the original alone, so
it does not depend on the answer. A test that builds the page once passes either way.

## 5

verdict: broken
cue: default-sort
`toSorted()` compares the numbers as text. A row with the seats 8, 9, 10 and 11 becomes
10, 11, 8, 9, and between 11 and 8 the check finds a gap that is not there. Every row that starts
below 10 and goes past it is reported as wrong.

The sort is only a step on the way here. Nobody ever looks at the sorted list, so nobody sees the
strange order, only a wrong answer from the line below it. The comparison of neighbours is
correct, and that is where people search first. With `toSorted((a, b) => a - b)` the function
does what it says. When a check on neighbours gives a strange answer, print the list
that it really compares.

## 6

verdict: fine
cue: default-sort
The sort puts 10 before 9, and that looks like the usual mistake. Here it does no harm. The two
lists only have to end up in the same order if they hold the same numbers, and any fixed order is
good enough for that. Both sides are sorted by the same rule, so equal tickets give equal text. The
space keeps 1 and 12 apart from 11 and 2.

With a comparator the function would give the same answer for every pair of tickets. Some readers
would still prefer it. A `Set` would work too, since the six numbers are different. In real code,
the separator is the part that gets lost, and `join("")` mixes up tickets that are not the same.

## 7

verdict: fine
cue: float-money
Euros in a `number` and a comparison: that combination deserves a second look. But each amount stays
exactly as it was typed, and the same text always becomes the same number, so two bids of 12.30 are
equal. `>` keeps the first of them, as the rule wants.

A decimal number is a tiny bit off from the start, and that does no harm here, because the order of
two different prices stays right. In real code one volunteer types 12.30 and the next one 12.3. As
numbers these are equal, so the earlier bid still wins. A comparison of the two texts would take
them for different bids.

## 8

verdict: broken
cue: float-money
The loop adds 0.1 again and again, and each addition can leave a small error. After two steps the
price is 1.3000000000000003, which is more than 1.3, so the loop ends early. The sheet has
stickers for 1.10 and 1.20, and the last one is missing.

`toFixed(2)` hides the error in the text, so all the stickers that do appear look right. The
condition of the loop sees the raw number. With other limits the errors fall the other way and
the sheet is complete, which is why a quick try may show nothing. Count in whole cents, or count
the steps with a whole number and compute each price from `from`. A decimal number as a loop
counter is worth a second look everywhere.

## 9

verdict: depends
cue: zero-or-absent
The open fact is how cold these rooms get. `last ?` treats 0 like a missing value. If a room can be
at exactly 0 °C, its screen says "no reading yet" although there is one. A cellar where cheese
ripens at 12 °C never gets there, and for that room the line does what it should.

The text gives the unit and the whole degrees, and it does not say which rooms there are. So ask
the dairy, or look at a week of readings. If nobody can tell, `last === undefined` asks what the
line means to ask, and it costs nothing. In real code the first cold store arrives years after the
screen, and nobody thinks of this line on that day.
