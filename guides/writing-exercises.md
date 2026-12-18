# Writing an exercise

Use chapter 01 as the model for a plain exercise, and 24_architecture or
28_instinct for judgement exercises.

## Layout

```
exercises/NN_chapter/NN_idea/idea.ts        the file the learner edits
exercises/NN_chapter/NN_idea/idea.test.ts   the checker, which the learner reads
exercises/NN_chapter/NN_idea/PREDICT.md     optional: answer before anything runs (gate 1)
exercises/NN_chapter/NN_idea/CHOOSE.md      judging exercises only (gate 12)
solutions/NN_chapter/NN_idea/...            the same files, solved, marker removed,
                                            PREDICT.md and CHOOSE.md filled in
solutions/NN_chapter/NN_idea/HINTS.md       every exercise
solutions/NN_chapter/NN_idea/RECALL.md      recall exercises only
solutions/NN_chapter/NN_idea/compare/       judging exercises only
solutions/NN_chapter/NN_idea/reference/     staged exercises only: the code after each stage
```

- One directory per exercise. The runner treats any directory with a
  `*.test.ts` file as an exercise. It type-checks every `.ts` file in the
  directory with `tsc` (through a temporary config that extends the root
  `tsconfig.json`), then runs the top-level `*.test.ts` files with
  `node --test`.
- File names use underscores, like the directories: `fetch_user.ts`.
- Test files are identical in `exercises/` and `solutions/`, except where
  the test is the exercise (below).
- An exercise that needs its own `package.json` (15_modules does, for
  `imports` and `exports`) keeps it in the exercise directory.

## The exercise file

1. Line 1 is `// I AM NOT DONE`, then a blank line.
2. A header comment of 3 to 15 lines (20 at most): what the idea is and
   why it exists (the bug it prevents), and the minimal syntax as a short
   example that is not the answer. The header states the problem, never
   the repair: the learner can solve it from the header and the earlier
   chapters, but cannot copy the fix out of it. Fixes go in `HINTS.md`.
3. The header ends with a `Done when:` paragraph. It states behaviour, not
   steps, and names in backticks every export the tests import from the
   exercise's own modules. `verify done` fails if one is missing.
4. Support fades. Chapters 01 to 06 may keep a short numbered `TODO:` list
   above `Done when:`, naming the step and never the code. From chapter 07
   on there is no TODO list.
5. The solution's header is byte-identical to the exercise's, so a diff
   shows code only. `verify headers` checks it.
6. The code is broken in one place, and the break is the idea being taught.
   It shows up as a type error or a failing test. Do not hide typos for the
   learner to find. A type error that names the idea ("'graphemes' is
   declared but never read") is a fair hint.
7. Names from real programs: invoices, webhooks, log lines, HTTP routes. Use
   the reserved `example.com` and `.invalid` domains for hosts.
8. The file is Biome-clean as shipped: tabs, double quotes. ASCII prose, no
   em dashes.

## Hints

`solutions/<path>/HINTS.md` starts with one line ("Hints for this exercise,
from far to near. Take one at a time.") and then has 2 to 4 `## ` sections.
The first says where to look, the middle ones explain the mechanism, and
only the last comes close to the fix, still without the code. In a recall
exercise the first hint gives only the symptom; in a judging exercise the
hints are about the code, never the choice. `npm run hint -- <name>` shows
one more section each time, and `verify hints` checks every file.

## The test file

- `node:test` and `node:assert/strict`, nothing else.
- Test titles are sentences stating the behaviour a user relies on: "a
  missing user is a 404 and is not logged", not "getUserHandler works".
- Failure messages say what happened and what was expected, and may say
  why the result is wrong: `"timeoutMs 0 became 5000, want 0"`. They never
  name the function, line or pattern that fixes it, and in recall and
  judging exercises they never name the idea.
- An exercise about a common mistake makes that mistake fail in the test,
  so the learner sees it happen.
- Type-level checks use `// @ts-expect-error` on a line that must not
  compile. A shipped exercise where that line compiles fails with "Unused
  '@ts-expect-error' directive".
- Tests do not use the internet and do not sleep. Start servers on port 0,
  use `:memory:` databases and `fs.mkdtemp` directories, and drive time with
  `mock.timers` or an injected clock.

## When the test is the exercise

In 14_testing the learner writes the test, so the test files in
`exercises/` and `solutions/` differ, and the marker is in the learner's
test file. Each exercise has a `grade.test.ts` that calls
`assertCatchesMutants` from `runner/grade.ts`. It reruns the learner's tests
once for each file in `mutants/`, a broken copy of the code under test whose
first line is a comment naming the bug. `runner/redirect.ts`, loaded with
`--import`, swaps the real module for the mutant. Every mutant must make the
learner's tests fail.

## Current TypeScript

The repo targets Node 26 and TypeScript 7. Where older material shows one
of the left-hand patterns, teach the right-hand one:

| Old way                                                 | Teach instead                                                                    |
| ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `ts-node`, `tsx` or a build step to run TypeScript      | `node file.ts` (type stripping), `tsc --noEmit` to type-check                    |
| `enum`, `namespace`, constructor parameter properties   | `as const` objects and unions, modules, declared fields (`erasableSyntaxOnly`)   |
| `import { Foo }` for a type                             | `import type { Foo }` (`verbatimModuleSyntax`)                                   |
| extensionless relative imports                          | `./file.ts`                                                                      |
| `any`                                                   | `unknown`, narrowed                                                              |
| `JSON.parse(text) as T`                                 | parse as `unknown`, then validate (arktype or zod)                               |
| `catch (e: any)`                                        | `catch (err)` with `err: unknown`, narrowed with `Error.isError` or `instanceof` |
| `new Error(\`... ${err.message}\`)`                     | `new Error("...", { cause: err })`                                               |
| `arr.sort()` on data you did not create                 | `toSorted`, `toReversed`, `toSpliced`, `with`                                    |
| `JSON.parse(JSON.stringify(x))`                         | `structuredClone(x)`                                                             |
| hand-written group-by loops                             | `Map.groupBy`, `Object.groupBy`                                                  |
| `Array.from(set).filter(...)` for set algebra           | `union`, `intersection`, `difference`, `isSubsetOf`                              |
| `if (!map.has(k)) map.set(k, v)`                        | `map.getOrInsert(k, v)`, `getOrInsertComputed`                                   |
| `moment`, `date-fns` for date arithmetic                | `Temporal`                                                                       |
| `uuid` package                                          | `crypto.randomUUID()`                                                            |
| `yargs`, `commander` for a small CLI                    | `util.parseArgs`                                                                 |
| `dotenv`                                                | `node --env-file`, parsed once at startup                                        |
| `chalk`                                                 | `util.styleText`                                                                 |
| `axios`, `node-fetch`                                   | global `fetch`                                                                   |
| `better-sqlite3` for a local database                   | `node:sqlite`                                                                    |
| Jest or Mocha in a Node project                         | `node:test`, `node:assert/strict`                                                |
| `setTimeout` in tests                                   | `mock.timers` or an injected clock                                               |
| `__dirname`                                             | `import.meta.dirname`                                                            |
| `try { ... } finally { x.close() }` around one resource | `using x = ...`                                                                  |
| Express for a new service                               | Hono (see `exercises/18_http_server/README.md`)                                  |

In every exercise and solution, keep the cause when rethrowing, pass an
`AbortSignal` to anything that waits, and never make a test pass by
ignoring an error.

## Judgement files

The gates come from the lecturer guide; this is how each looks here. The
runner reads every file named below, so none of them is a note the learner
keeps for nobody.

| Gate                     | Files                                                                                            | Checked by                                                                                                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, prediction            | `PREDICT.md` with `## ` questions, last `## Ready? Write yes below once your answers are final.` | the runner runs nothing until every section has text and the last says yes; it keeps the first answers in `.typescriptlings/` and shows them next to later results                                          |
| 2, breaking input        | a table row or a fast-check seed the learner adds                                                | the test runs it on a frozen copy of the shipped code (`original.ts`) and on the fixed code                                                                                                                 |
| 3, minimise              | the cut-down file                                                                                | the test checks the same error and a line limit                                                                                                                                                             |
| 4, answer                | `ANSWER`                                                                                         | the test compares the SHA-256 of its first line                                                                                                                                                             |
| 5 and 6, stages and cost | `x.test.ts`, `x.stage2.test.ts`, `x.stage3.test.ts`; `solutions/<path>/reference/stageN/`        | the runner unlocks stage N after N-1 passes and prints lines and files changed next to the reference's                                                                                                      |
| 7, idiom                 | the rewrite                                                                                      | a narrow source check (`27_idioms/_kit/ast.ts` parses with the TypeScript 7.1 API) plus a hidden edge case. The test and the chapter README apologise: a correct answer written another way can be rejected |
| 8, composition           | none                                                                                             | each part's own tests pass; the joined test fails                                                                                                                                                           |
| 9, mutants               | the learner's tests                                                                              | `grade.test.ts` with `assertCatchesMutants` from `runner/grade.ts`                                                                                                                                          |
| 10, log                  | `LOG.md`                                                                                         | a test checks entries and sections; always paired with gate 3 or 4                                                                                                                                          |
| 11, tool output          | a config, script or checker                                                                      | run on a shipped corpus, it reports exactly the planted problems                                                                                                                                            |
| 12, choice               | `CHOOSE.md`; `solutions/<path>/compare/`                                                         | after the pass the runner shows two designs in random order, the change, and `reasoning.md`. `verify compare` checks the designs                                                                            |

Judging exercises (`NN_choose_<setting>`): `compare/` holds `a/`, `b/`,
`a_changed/`, `b_changed/`, `change.md`, `reasoning.md` (which writes `{a}`
and `{b}`, because the runner swaps labels) and `testdata/*.test.ts` for
the change. Neither design is a strawman. Each judgement chapter has one
where the simpler design wins and one where the structured one does, and
`reasoning.md` says under what change the other would win.

Recall exercises (`NN_recall_<setting>`) are numbered last in their
chapter, after the mixed exercise. The plan is in [recall.md](recall.md).

## A chapter

- Exercises go from easy to hard. The first one is nearly solved.
- At least one exercise on a mistake people often make, such as `||` eating
  a 0, and at least one predict-first exercise.
- `NN_mixed_<topic>` needs this chapter and at least one earlier one. From
  08_json on, a recall exercise follows it.
- Order: language chapters (01 to 24), library and web (25, 26), idioms,
  instinct and tooling (27 to 29), then latest (30).
- A chapter whose ideas are judgement calls gets a README with the decision
  rule and its judging exercises.
- The final chapter, latest, follows its own rule: [latest.md](latest.md).

## Checking it

```
node runner/main.ts verify shipped     # every exercise fails and has its marker
node runner/main.ts verify solutions   # every solution passes
node runner/main.ts verify done        # Done when names what the tests import
node runner/main.ts verify headers     # solution headers match
node runner/main.ts verify hints       # 2 to 4 hints each
node runner/main.ts verify compare     # judging designs and their changes pass
npm run test:runner                    # the runner's own tests
npx biome check                        # formatting everywhere, lint outside exercises/
```

Read the failure of a new exercise before you call it done, and check that
it fails for the idea, not for something incidental. CI and the pre-commit
hook run all of these.
