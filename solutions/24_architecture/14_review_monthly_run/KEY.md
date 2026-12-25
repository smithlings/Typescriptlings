# Key

## run.ts:27

kind: problem
also: 18, 23, 24, 25, 26, 28, 31
cue: repeated-effect
A second attempt begins with the first child again. If the mail server goes away at the fourth mail,
three families have their invoice already, and a minute later they get another one. It has a
number of its own, so it looks like a new debt and not like a copy. `save` runs again too, and
the books count both.

A retry may repeat only what does no harm when it is done twice. Here that is a single mail at
most, so put the attempts around `send`. A run that is started again by hand has the same
trouble, and for that the order has to change too. Today an invoice is saved after its mail, so nobody knows its number if the
program ends in between. Save it first, together with its number, and mark it as sent after the mail. A new run
then sends what has no mark yet, with the old number.

## invoices.ts:27

kind: problem
also: 24, 25, 26, 32
cue: breaking-change
The rule in the description is about the first day of the month, and the code asks for today. The run
for May starts on 1 June. A child who was two on 1 May and turned three on the 20th pays 42.00
a day, where 56.00 is right. When the office asks for an old month again, the same invoice
comes out with another sum.

Up to now `invoiceFor` needed nothing but its arguments, and the month is one of them. The first
of that month is `${month}-01`. The clock inside the function hides from the tests as well: the baby
in `run.test.ts` is small today, and on 2 November 2028 that test turns red with nobody
having touched it.

The same line forgets the month a second time. The new price begins in May. If the office asks for April
again, a small child now costs 56.00 a day there too, and the family has already paid 42.00.

## run.ts:13

kind: problem
also: 1, db.ts:7-10, db.ts:15-17
cue: shared-mutation
`monthlyRun` gets its store from outside, and this line goes past it to the real database. The preview
hands in a store that saves nothing, and still takes a number for each child. On the next day the
real invoices begin where the preview stopped, and the tax office sees a gap each month.

In the tests nobody notices, because without a setting the database is an empty one in memory. A
function that takes what it needs as a parameter makes a promise: give me a harmless one, and I
do no harm. One import breaks it. `nextNumber` belongs in `Store`, and the compiler then shows
every caller that has to say where its numbers come from.

The place matters too. All numbers are taken before the first mail, so a run that breaks off leaves
a gap of its own. The mail needs the number, so save number and invoice in one step
before the mail, and there is none.

## run.ts:14

kind: fine
also: 15
cue: sequential-awaits
The list is walked through once for the prices, once for the total and once for the mails, and one
loop could do all three. For some eighty children that is far below a millisecond, and the mails
take minutes.

The three steps are easier to read apart, and the order has a use: the sum is in the log before the
first mail leaves. Somebody who sees a strange number there can still stop the run.

## run.ts:17

kind: fine
also: 16
cue: sequential-awaits
An `await` in a loop often means that things wait for each other without a reason. Here there is one: the
comment at `send` says that the mail server takes one invoice at a time. `Promise.all` would open eighty
connections at once.

It also keeps the books right. Each invoice is saved after its own mail, so what is saved has been
sent. Without the comment you would be right to ask.

## run.ts:30

kind: style
The 3 here and the 60,000 in the next line could have names. The two lines stand together, and the
description says the same numbers, so nobody will search for them. Beside a family that pays twice, it is
not worth your colleague's time.

## run.test.ts:36-48

kind: extra
also: 30
cue: weak-test
The mail server fails at the first mail, and that is the only moment at which starting again is harmless. If the
test let the second mail fail, the list would be 1, 1, 2 and the test red.

When a test is about a failure in the middle, let it fail in the middle. The same holds for the test
of the small child: a birthday far away from every border shows that there are two prices, and not which day
decides.
