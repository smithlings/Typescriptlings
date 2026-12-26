# Predict before you run

Read rooms.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A plain object used as a dictionary for names that people choose.

## Where in the code?

`#lines` is `{}`, and `book` asks it for `this.#lines[room]`. Nobody has booked the room `constructor` yet, and the answer is
still not `undefined`: it is the function `Object`, which every plain object inherits. It has no `then`, so
each try ends in a TypeError. `toString` and `__proto__` fail for the same reason.

## Ready? Write yes below once your answers are final.

yes
