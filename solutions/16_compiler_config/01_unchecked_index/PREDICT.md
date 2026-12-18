# Predict before you run

Read request_line.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## For the line "", what array does line.trim().split(/\s+/) return?

[""], an array holding one empty string, not an empty array. split always
returns at least one element, so a check for "no parts" never fires, and
"" comes out as a method of "" with a path of undefined.

## Suppose you add `if (parts.length !== 2) return undefined;` before the return. What type does the compiler give parts[1] after it?

Still string | undefined. A length check does not narrow the type of an
element of a string[]; the compiler only tracks length for tuples. Check
the elements themselves (destructure them and compare with undefined), and
the compiler follows that.

## Ready? Write yes below once your answers are final.

yes
