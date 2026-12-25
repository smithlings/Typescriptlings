# Predict before you run

Read search.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does `readSearch({ town: "Riva" })` return, as shipped?

`{ page: 1, order: "price", filters: { town: "Riva" } }`. Both fields were left out, so
both are undefined, and that is when a default in a pattern steps in.

## What does it return for `{ "page": null, "sort": null, "town": "Riva" }` from the app?

`{ page: null, order: null, filters: { town: "Riva" } }`. A default is only used for
undefined, and null is a value like any other. The type says `number`, so nothing warned
anybody. The same goes for a default in a list of parameters.

## Inside the function, is there a variable `sort`? What would you find in `filters.sort`?

There is no `sort`. The part before the colon is the name of the field, and the part after it
is the variable, so the value is called `order`. `filters` holds only what the
pattern did not name, so `filters.sort` is undefined, and the caller's object
still has it.

## Ready? Write yes below once your answers are final.

yes
