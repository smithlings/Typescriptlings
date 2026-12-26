# Predict before you run

Read test_data.ts and order.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which of these compile as shipped: `anOrder({ at: {} })`, `anOrder({ lines: [undefined] })`, `anOrder({ lines: [{ pieces: 3 }] })`?

All three. `DeepPartial` goes into the `Date` as well and makes its methods optional, so an
empty object is a fine date. In a list it makes the entries optional, so `undefined` may stand there. And
a line may leave out its `sku`, which nobody fills in later.

## One could repair `DeepPartial`: leave dates alone, leave lists alone. What will the next person have to add?

Whatever an order gets next: a `Map`, a `Set`, a class, a field that is a union. Each time the type is
wrong first, and nobody hears about it. The function that joins the parts has to know the same
cases, or it does something else than the type says.

## What does the plain version cost, and when would a type for all levels be worth it?

It costs a few letters. A test that needs three pieces writes `lines: [aLine({ pieces: 3 })]`. In return the
message for `{ at: {} }` says that a `Date` is expected, and every order in a test is
one that could exist.

A type for all levels can be worth it for settings with many levels, when most callers change one value
deep inside, and a function really joins all levels. Then take one from a library that has tests for it.

The first idea, `Partial<Order>` and a spread, has a gap too: `anOrder({ at: undefined })` compiles, and
the `undefined` wins over the example. Default values in the parameter, `{ at = new Date(...) }`, close
it. The compiler option `exactOptionalPropertyTypes` would refuse the call.

## Ready? Write yes below once your answers are final.

yes
