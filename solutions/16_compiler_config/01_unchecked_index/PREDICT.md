# Predict before you run

Read request_line.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## For the line "", what array does line.trim().split(/\s+/) return?

It returns [""], an array with one empty string. When split finds no
separator, it returns the whole text as one part, and here the whole text is
empty. So parts.length is 1 and never 0, and a check for "no parts" does not
find an empty line.

## Suppose you add `if (parts.length !== 2) return undefined;` before the return. What type does the compiler give parts[1] after it?

It is still string | undefined. TypeScript knows the length of a tuple, but
it does not connect the length of a string[] with its elements. Take the
elements out and compare them with undefined, and the compiler follows.

## Ready? Write yes below once your answers are final.

yes
