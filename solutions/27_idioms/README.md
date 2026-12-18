# Idioms: code that reads the way TypeScript readers expect

Earlier chapters accept any code that passes. This one does not. Each
exercise ships code that type-checks and mostly works, written in habits
from other languages: Java getters and a class for every job, `any` as an
escape hatch, C-style index loops, boolean flag parameters, thrown strings,
null and undefined checked one at a time, shared mutable defaults, a
`default:` branch that hides a missing case, status constants typed as
plain `string`, and truthiness checks on numbers. The tests fail it on two
things: a check that reads the source for the habit, and an edge case the
untidy version gets wrong. The two usually go together. Untidy code is
where bugs hide, and rewriting it the way TypeScript is usually written
often fixes a bug you had not found yet.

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
until you answer. 12 and 13 are judging exercises with a `CHOOSE.md`. The
mixed exercise, 14_mixed_expense_report, is three files; some spots are
worth changing and some are fine, and knowing what not to touch is half
the job. 15 brings back an idea from an earlier chapter.

## What checks each exercise

| Gate      | You produce          | What checks it                                          | Exercises    |
| --------- | -------------------- | ------------------------------------------------------- | ------------ |
| 7 Idiom   | the rewrite          | a source check plus an edge case the old code got wrong | 01 to 10, 14 |
| 1 Predict | `PREDICT.md` answers | the runner waits for them and keeps your first answers  | 10, 15       |
| 4 Answer  | one line in `ANSWER` | a SHA-256 of it, so the answer is not in the repo       | 11           |
| 12 Choice | `CHOOSE.md`          | nothing is graded: the runner shows two designs         | 12, 13       |

## Finding out what TypeScript expects

11_search_options_interfaces is answered by searching type declarations
that ship with this repo. Nothing needs the network:

    grep -nE '^\s*(export\s+)?interface \w+Options\b' node_modules/@types/node/fs.d.ts
    ls node_modules/@typescript/*/lib/lib.es*.d.ts

- Search for the shape of a declaration (`^\s*interface`, `function \w+Sync`),
  not for words in comments.
- Trust current declarations. Skip `ts5.x/` folders in `@types/node`: they
  are copies for older compilers. Deprecated APIs are marked `@deprecated`.
- The `lib.*.d.ts` files describe the language and the platform; `@types/node`
  describes Node. Both are what millions of editors show every day.
- Three or four declarations that agree are enough. One is a coincidence.

Counts like this depend on the version installed; the test names the one
it was counted on.

Further reading: the TypeScript Handbook's
[Do's and Don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html).
