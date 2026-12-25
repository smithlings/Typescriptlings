# Predict before you run

Read change.ts, then write your answer under each question and save. The runner does not run the
tests until every question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## `shop.hours[0].open` changes from 10 to 9, and nothing is written into the old settings. How many objects and lists are new?

Four: the first of the hours, the list `hours`, `shop` and the settings. Each of them is a copy with
one thing replaced. `mail` and the other hours can stay the same objects, and the page does not
redraw them. `structuredClone` makes all of it new.

## A request sends the path `["__proto__", "admin"]` and the value true. What does the shipped code do with it?

It walks from the copy to `__proto__`, which is the object that all objects share, and writes
`admin` there. From then on `user.admin` is true for every user of the program who has no such
field of his own. `"shop" in settings` would not stop it, because `"__proto__" in settings` is
true as well. `Object.hasOwn` asks only for what is really there.

## Ready? Write yes below once your answers are final.

yes
