# Predict before you run

Read shelf.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What do you put the books into, so that `get` need not search? Name two possibilities, and what somebody could type at the desk that makes them different.

A plain object and a `Map`. An object finds more than was put in: for "constructor" it gives a
function, and the desk shows it as if it were a book. A `Map` has only its own entries.

It has a second difference that shows later. An object turns every key into a text, so 7 and "7"
are the same key. A `Map` keeps them apart, as with `===`.

## Later the library may want to look up other things. What of your plan holds only for books and their ISBN, and what does for everything? Build only what the tests ask for.

Only the types are about books. Going through a list once and putting each item under one of its
fields is the same for members and rooms. So `Book` becomes `T`, "isbn" becomes `K extends keyof T`,
and the type of the value follows as `T[K]`.

What does not hold for everything is "one item for each value". It is true for an ISBN only as long as nobody
buys a second copy. A `Map` made from pairs keeps the last one and says nothing.

## Ready? Write yes below once your answers are final.

yes
