# Predict before you run

Read retry.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What can a caller notice about a function? Write down everything that `withRetry` could lose.

What it takes and what it returns, for each of its overloads. Type parameters, which tie the two
together. Which `this` it needs. Its fields. All of that is in the type. When the program runs, the
type is gone, and `this` and the fields have to be handed on by the code. A caller can also notice
time: three tries take longer than one.

## `<A extends unknown[], R>` looks right. What happens to a function with two overloads?

The compiler has to find one `A` and one `R`, and takes them from the last overload. `find("b1")`
compiled before and does not afterwards, although nothing about `findBook` has changed. Nobody gets
an error at `withRetry(findBook)`, only later at the calls.

## A colleague proposes `retry(() => findBook("b1"))` instead. What would that make easier, and what would you give up?

Nearly everything here. That function has no arguments, no `this` and no fields, so `<T>(fn: () =>
Promise<T>): Promise<T>` says it all, and the call inside is an ordinary call. You give up a
function that can be handed on: each place that calls `findBook` has to remember the retry.

In a library of our own we would offer this one first. The caller sees at the call that it can run
three times, can do more than one thing in it, and there is no cast to trust. `withRetry` pays when
many places call the same function, or when code that you cannot change expects to get a function.

## Ready? Write yes below once your answers are final.

yes
