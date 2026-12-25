Hints for this exercise, from far to near. Take one at a time.

## Which question tells data from error?

Take the two examples in BAKERY.md. Now ask `if (body.data)` for each, and write down what
happens with 0. What does the bakery use to say "there is none"?

## How many cases did you write down?

`data` can be null or not, and so can `error`. That makes four. Two of them are answers. What
should happen in the other two? And what is a field that is missing?

## Three kinds of trouble

The bakery says no: that is ordinary, and the page shows it. The body makes no sense, or the data
cannot be read: only a developer can do something about that. 05_result_or_throw has a
rule for this. 02_cause shows how the first error stays with the second.

## From unknown to fields

A small function `isObject(value): value is ...` lets you read fields as `unknown`, and then you check each
one. Do it for the body, for `meta` and for `error`.
