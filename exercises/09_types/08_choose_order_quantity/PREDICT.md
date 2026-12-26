# Predict before you run

Read order.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

Three people in the shop have three ideas for `addToOrder(lines, sku, quantity)`:

1. `quantity` stays a `number`. `addToOrder` looks at it and throws.
2. `quantity` gets a type of its own. `toQuantity(n)` checks a number and returns that
   type, and nothing else makes one.
3. `quantity` is one of `1 | 2 | 3 | ...` up to 500, and a type writes out the list.

## A colleague writes `addToOrder(lines, "FERN-1", 20)`. What does each idea do with it?

## A caller has a variable `n` of type `number`. What does each idea do with `addToOrder(lines, "FERN-1", n)`?

## And what happens with NaN, 1.5 and "20", first when somebody writes them in the code, and then when they come from the page?

## Which idea would you take for the two callers in order.ts, and why?

## Ready? Write yes below once your answers are final.
