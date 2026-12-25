# Key

## 1

verdict: fine
cue: text-as-number
`parseInt` reads the digits at the start and drops the rest without a word. For text that people
type, that turns `12,5` into 12 and `1e3` into 1, so it deserves a second look. This text comes from
a machine that knows one form: digits, a space and the unit. What gets lost is always the unit, and
what stays is the weight.

`Number("23 kg")` would be `NaN`, so the stricter function would be the wrong one here. In real
code, a new scale that writes `23.5 kg` or counts in pounds makes the total wrong, and no error
tells the pilot.

## 2

verdict: broken
cue: float-money
0.05 has no exact form as a fraction in binary, so the remainder is hardly ever a clean 0.
`1.2 % 0.05` is 0.0499..., nearly a whole coin, and the form refuses 1.20. Of the prices from
0.05 to 2.00 euros that these coins can pay, it refuses most.

The rule itself is right, and it reads like the sentence in the manual, so nothing looks odd. The
repair is to do the check in cents: `const cents = Math.round(euros * 100)`, and then
`cents % 5 === 0`. A tolerance would need two sides here, since the remainder can end up just above
0 or just below 0.05.

## 3

verdict: broken
cue: zero-or-absent
The loop finds the 0 and stores it in `best`. For the next dictation `!best` is true again, and the
next number takes its place. With 3, 0, 2 and 5 the result is 2. The 0 survives only if it is the
last one in the pile.

`!best` is meant to ask whether there is a value yet, and it also asks whether the value is 0. For a
lowest number, 0 is the best there can be, so the loop loses exactly the result it is looking for.
Write `best === undefined`. A test with 3, 1 and 2 passes, since people who make up numbers rarely
think of a 0.

## 4

verdict: depends
cue: zero-or-absent
The open fact is whether the board has given anyone a fee of 0. `||` puts 40 in the place of a
missing fee, and in the place of a 0 too. If the other fees are 20 for pupils and 80 for families,
the sum is right. If an honorary member pays nothing, the club plans with 40 euros that never
arrive.

The type `fee?: number` allows a 0 and does not say whether there is one. Ask the office, or search
the list for a 0, before you call this a bug. `??` replaces only what is missing and is right for
both answers, so it is the better habit. Then the sum no longer hangs on the next decision of the
board.

## 5

verdict: fine
cue: float-money
Fractions are added and the sum is compared with `===`, which usually goes wrong. Here it cannot. A
`number` stores halves, quarters and eighths exactly, because they are powers of two. Every entry is
a multiple of 0.25, so every sum is one too, and eight hours are exactly 8.

"Never compare decimals with `===`" is a good habit, and this function gets away without it only
because the form lets nothing but quarters in. The code does not show that it relies on the form, so
a comment next to the comparison would help. In real code the form is changed one day, and nobody
thinks of this line.

## 6

verdict: broken
cue: text-as-number
An empty text does not become `NaN`. `Number("")` is 0, so the check in the loop lets it through,
and a mark that nobody gave is added and counted. With `4`, `5`, an empty text, `3` and `4` the
average is 3.2, and it should be 4.

The check for `NaN` shows that someone thought about bad text, and for `none` it works. The empty
text slips by. The website shows a number that is possible and only a little too low, so nobody
asks. Compare the text with `""` before you convert it, and trim it first, because a text of spaces
is 0 as well. Wherever text becomes a number, the empty text is the first one to try.

## 7

verdict: broken
cue: float-money
A rent of 1,000.00 euros is 100,000 cents. For three people the share is 33,333.33... cents, and
`Math.round` makes 33,333 of it. Three of those are 99,999, so the landlord gets one cent too
little every month.

Whole cents make this code look safe, and the rounding even looks careful. But a division brings
the fractions back, and rounding each part on its own does not keep the sum. No way of rounding
the same share for everyone can do that. Something has to hand out the cents that are left over:
give everyone `Math.floor(...)`, and one cent more to the first `rentCents % flatmates.length`
of them. Whenever money is divided, add up the parts and compare them with the whole.

## 8

verdict: depends
cue: float-money
The open fact is the unit of `amount`. Many payment companies send whole cents, so 12.30 euros
arrive as 1230. Sums of whole numbers are exact, and `===` is the right comparison. If the
company sends euros, payments of 0.10 and 0.20 add up to 0.30000000000000004, and somebody
searches all evening for a difference that does not exist.

The name `amount` does not say it, and the type cannot, because both are a `number`. Look at one
real payment or at the documentation before you judge the sum. Then write the answer into the
name, as in `amountCents`, so that the next reader does not have to look it up. A test with 5
and 10 passes for either unit and proves nothing.
