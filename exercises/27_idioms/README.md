# Idioms: code that reads the way TypeScript readers expect

Earlier chapters accept any code that passes. This one does not. Each
exercise ships code that type-checks and mostly works, written in habits
from other languages: Java getters and a class for every job, `any` as an
escape hatch, C-style index loops, boolean flag parameters, thrown strings,
null and undefined checked one at a time, shared mutable defaults, a
`default:` branch that hides a missing case, status constants typed as
plain `string`, and truthiness checks on numbers. The tests fail it on two
things: a check that reads the source for the habit, and an edge case the
untidy version gets wrong. Rewriting the code the way TypeScript is usually
written often fixes a bug you had not found yet.

The failure message names the problem, not the fix. Working out the fix is
the exercise.

A note on the source checks. They read your code (with the TypeScript 7
parser, through the small helper in `_kit/`) and look for one way of
writing it, and code rarely has only one right answer. If your version is
correct and a check still rejects it, the check is at fault, not you, and
we are sorry for the trouble. To move on, copy ours from solutions/ at the
same path and compare the two: seeing what we were going for, and where
you disagree, is part of the lesson.

10_truthiness_cart has a `PREDICT.md`: the runner does not run its tests
until you answer. 11 and 12 are judging exercises with a `CHOOSE.md`. The
mixed exercise, 13_mixed_expense_report, is three files. Some spots are
worth changing and some are fine. 14 starts from a ticket: read what people
collected in `evidence.md`, find the cause, then repair it. 15 and 16 each
bring back an idea from an earlier chapter.

## What checks each exercise

| Gate      | You produce          | What checks it                                          | Exercises      |
| --------- | -------------------- | ------------------------------------------------------- | -------------- |
| 7 Idiom   | the rewrite          | a source check plus an edge case the old code got wrong | 01 to 10, 13   |
| 1 Predict | `PREDICT.md` answers | the runner waits for them and keeps your first answers  | 10, 14, 15, 16 |
| 12 Choice | `CHOOSE.md`          | nothing is graded: the runner shows two designs         | 11, 12         |

Further reading: the TypeScript Handbook's
[Do's and Don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html).
