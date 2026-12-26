# Predict before you run

Read money.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does the compiler know about the currency of an amount from the database? May such an amount be added to anything?

Only that it is one of the two. So it may not be added to anything, not even to itself as
far as the compiler can tell. Somebody has to look first, and the best moment is before the amount is
made: after `if (currency === "EUR")` the call `money(currency, 900)` makes euros. A look at
`amount.currency` later does not help in our version, because it narrows that one field and
not the type of the amount. `totalOf` needs none of this: it only reads the cents.

## What is your first idea for the types? Find a call that could mix the currencies and still compiles.

Many people write `add<C extends Currency>(a: Money<C>, b: Money<C>)`. It reads like "both the same", but
the compiler may choose `"EUR" | "USD"` for C, and then euros and dollars both fit. So
it stops nothing here. The other first idea, a check that throws, is right as well, and it speaks
when a customer is already waiting.

## Is such a type worth it? Say what a plain `Money` with a check in `add` would cost here, and when you would choose it.

Here it is: two currencies, two lines, and the mistake has already been on an invoice. A colleague
who tries reads that `Money<"EUR">` does not fit `Money<"USD">`.

With thirty currencies we would not write thirty lines. Then nearly every amount comes from a database, the
compiler knows none of them, and we would take the plain `Money` and let `add` throw. That check is
also a good idea next to the type when others call `add` from JavaScript.

## Ready? Write yes below once your answers are final.

yes
