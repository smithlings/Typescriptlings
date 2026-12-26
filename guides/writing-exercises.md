# Writing an exercise

Use chapter 01 as the model for a plain exercise, and 24_architecture or
28_instinct for judgement exercises. Triage, review and first-move exercises
have their own section and models, below.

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
solutions/NN_chapter/NN_idea/wrong/<slug>/  optional: a wrong solution the tests must reject
```

- One directory per exercise. The runner treats any directory with a
  `*.test.ts` file, or a `TRIAGE.md`, `REVIEW.md` or `FIRST.md`, as an
  exercise. A directory whose name starts with `_`, such as `33_on_your_own/_kit`,
  holds helpers for the tests of its chapter. It type-checks every `.ts` file in the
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
2. A header comment of 3 to 15 lines, or up to about 30 when `Done when` has
   many points: what the idea is and why it exists (the bug it prevents), and
   the minimal syntax as a short example that is not the answer. The header states the problem, never
   the repair: the learner can solve it from the header and the earlier
   chapters, but cannot copy the fix out of it. Fixes go in `HINTS.md`.
3. The header ends with a `Done when:` paragraph. It states behaviour, not
   steps, and names in backticks every export the tests import from the
   exercise's own modules. `verify done` fails if one is missing. Above
   about 40 words, make it one short sentence and a list of short points
   (`-`, in the same comment block).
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
9. Where the header leaves a choice open, the tests accept every reasonable
   choice. Otherwise it states the rule: a format, a limit, an order, what
   counts as empty. If types or files have to stay as they are, it says so.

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
- The first run on the shipped code gives a short, useful message: no crash,
  no hang, no wall of output, and none of the answers the learner should
  find. Put a long list of bad inputs into one test that names those that got
  through. A test that is green only because an earlier step failed says
  nothing, so make it check that step first.
- The runner shows the first two failures in full and only names the others
  (`run <name> --all` shows everything), so put the most telling test first.
- The learner reads `solutions/<name>/PREDICT.md`: once the exercise passes, the
  runner prints each answer under the learner's own. So each answer says what
  really happens and why, in two to five plain sentences. Run the shipped code
  before you write down an output, a number, an error text or an order, and say
  so where a figure depends on the machine. In a recall exercise the answers
  name the idea in a few words and the place in the code. RECALL.md is printed
  right after them and explains the idea, so do not say the same thing twice.
- An exercise about a common mistake makes that mistake fail in the test,
  so the learner sees it happen.
- Type-level checks use `// @ts-expect-error` on a line that must not
  compile. A shipped exercise where that line compiles fails with "Unused
  '@ts-expect-error' directive".
- Tests do not use the internet and do not sleep. Start servers on port 0,
  use `:memory:` databases and `fs.mkdtemp` directories, and drive time with
  `mock.timers` or an injected clock.

## Wrong solutions

A test that accepts wrong code teaches it. When you find a wrong or shortcut
solution that passes, strengthen the test and keep the solution in
`solutions/<path>/wrong/<slug>/`, one directory per mistake. It holds only
the files that differ from the solution, under the same names (a
`package.json` or a test file works too). The first `.ts` file starts with
two lines:

```
// Wrong: joins userId and device without a separator, so two sessions share a key
// Caught by: a session is never returned for another user
```

`Caught by:` is the title of a test that must fail, or `file.ts TS2578` when
the type check rejects it; then that must be the only kind of type error.
`node runner/main.ts verify wrong [chapter or name]` puts the files on top
of the solution in a temporary copy, one solution at a time, and fails if
one passes or fails for another reason, such as a missing import. Leave the
exercise's header out of the wrong files.

When Windows cannot show the mistake, because it has no such signal for
example, a third line says why, and the solution is left out there:
`// Not on windows: it cannot send SIGTERM to another program`.

- Prefer a test of behaviour, then a type test with `@ts-expect-error`. Use
  a source check only where behaviour cannot tell the difference.
- When the point is that a later mistake in the learner's own file must be a
  compile error, `compilesWith` from `runner/grade.ts` makes that mistake in
  a copy and type-checks it (09_types/03). When it is a mistake in code that
  uses the learner's, see [Checks on types](#checks-on-types).
- Before you tighten a test, run `verify sound` on the exercise. If the header
  does not ask for what the new test checks, add it there.

The tests of one exercise are stopped after 60 seconds. Set
`TYPESCRIPTLINGS_TIMEOUT`, in seconds, to change that.

## Sound designs

A test can also refuse a correct solution, only because it is written another
way. Write a second one before you call a test done, and keep each one that
differs in its design, so that a later edit cannot make the test too strict:

```
solutions/<path>/testdata/sound/<slug>/   only the files that differ from the solution
```

The first line of one file says how the design differs from our solution:

```ts
// Sound: a counter tells the newest request, and the signal only saves work
export interface Seed {
```

- `verify sound` puts the files on top of the solution in a temporary copy,
  type-checks it and runs the tests, one design at a time.
  `verify sound 13_async_control` or `verify sound 13_async_control/11_puzzle_search_box`
  checks only those. An exercise without sound designs passes.
- In a staged exercise a design has to pass every stage. One that stops earlier
  says so: `// Sound up to stage 2: <how it differs>`.
- When a design is refused, first ask whether the header promises what the test
  checks. If it does not, the test is too strict. If it does, the design is wrong.
- Never put one under `exercises/`. A learner must not see it before the pass.

## An exercise without code

In 10_errors/11_first_own_program and 33_on_your_own/03_from_an_empty_folder the learner makes the
whole program, in a folder of their own. Such an exercise has three files next to HINTS.md:

- `BRIEF.md` says what the program does and holds the `Done when:` paragraph.
  `verify done` and `verify headers` read it like a header.
- `WHERE` holds the marker. The learner puts the path of their folder in its place.
  `watch` looks at that folder too. Until it has a `package.json`, only that file counts.
- The test starts the program in that folder as a process and looks at what it prints
  and leaves behind. It never reads the code, and the runner does not type-check it.

Our solution is in `testdata/program`, and its `WHERE` names that folder. The runner
does type-check that one. A sound design brings its own `WHERE` and its own folder. The
brief leaves the design open and states every form that the test reads. The one in 33 has
to be worth an evening. The one in 10 is the first of its kind for the learner: about 30 lines, for something
that people do, and the brief says which files to make and what to type first.

## When the test is the exercise

In 14_testing the learner writes the test, so the test files in
`exercises/` and `solutions/` differ, and the marker is in the learner's
test file. Each exercise has a `grade.test.ts` that calls
`assertCatchesMutants` from `runner/grade.ts`. It reruns the learner's tests
once for each file in `mutants/`, a broken copy of the code under test whose
first line is a comment naming the bug. `runner/redirect.ts`, loaded with
`--import`, swaps the real module for the mutant. Every mutant must make the
learner's tests fail.

## Checks on types

`runner/types.ts` has three checks for a test file. They use the compiler's
own API, write no files, and see the code as the compiler does, so a comment
or a string that mentions `any` is not a find. The example below is a brand
for quantities; import what you use from `"../../../runner/types.ts"`.

**`assertNoEscapes`** refuses `any`, a type assertion other than `as const`, a
`!` (also in `let x!: T`), `@ts-ignore`, `@ts-nocheck` and
`@ts-expect-error`. It reads every `.ts`, `.mts` and `.cts` file of the exercise
that is not a `.test.ts` file or in a directory such as `wrong/`, or only `files`.
Those files may import packages, JSON and each other, and nothing else, because a
helper that nobody reads could hold any of these. `allow` names one place that may hold one escape: a
`cast`, an `any` or a `nonNull`. A brand needs that, because its parse
function has to end with one cast.

```ts
test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, {
		why: "the pick list trusts that every Quantity was checked",
		allow: { cast: "parseQuantity" }, // or "Quantity.parse" for a method
	}));
// quantity.ts line 12: `n as Quantity` asks the compiler to believe you
// instead of checking, and here the pick list trusts that every Quantity ...
```

`why` ends that sentence, so write what goes wrong in this exercise, and tell
the learner about the rule in the header.

Known limits. The check does not see these, so test them with bad values:

- an `any` that comes from a library, such as the result of `JSON.parse`, or from
  `Function(...)`
- a type predicate that lies, `x is T` or `asserts x is T`
- an overload whose implementation is looser than its signatures
- a class and an interface with the same name, which TypeScript merges
- `declare value: number` in a class, which claims a field that nobody sets
- writing through a widened array or method parameter, as when a `Dog[]` is passed
  as an `Animal[]` and gets a cat

**`assertCallers`** type-checks small modules that use the learner's code, with
the settings of this repo; only unused names are allowed.

```ts
const head = 'import { order, parseQuantity } from "./quantity.ts";\n';
test("only a checked quantity can be ordered", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}order(parseQuantity("3"));` },
		{ refuses: `${head}order(3);`, at: "order(3)", says: ["Quantity"], not: ["never"] },
	]));
```

`at` is a part of the code that occurs once. The errors must be on its lines
and nowhere else, so write one mistake per caller. `says` and `not` look for
whole words in any case. Ask for names from the exercise, such as a field or a
currency, and not for the compiler's own words, which change between releases.
A list inside `says`, as in `says: [["price", "NumericKey"]]`, accepts any one
of its words. Leave both out when the message is not the point. `why` adds a
sentence to the failure.

**`assertTypesCatchMutants`** is for an exercise in which the learner writes
type tests. It is `assertCatchesMutants` for types.

```ts
test("the type tests notice every wrong type", () => assertTypesCatchMutants(import.meta.dirname, "recipes.types.ts", "recipes.ts"));
```

The learner's file must compile with the real `recipes.ts`, and must not
compile with any file from `mutants/` in its place. Such a file starts with a
comment that names the mistake (`// the result is any`), compiles by itself and
imports no other file. The learner's file is not called `.test.ts`, because the
grader reads it. Add `assertNoEscapes` with
`files: ["recipes.types.ts", "recipes.ts"]` and `expectErrors: true`, which allows `@ts-expect-error` and nothing else.

On one machine a run took 0.49 s without these checks. `assertNoEscapes` added
0.17 s, `assertCallers` with three callers 0.20 s, and
`assertTypesCatchMutants` with three mutants 0.41 s. More callers in one call
cost little, because they share one program; each mutant needs its own.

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
| `JSON.parse(text) as T`                                 | parse as `unknown`, then validate (arktype, zod or TypeBox)                      |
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

Each gate is one way to check a judgement. This is how it looks here. The
runner reads every file named below.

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
| 13, triage               | `TRIAGE.md`; `solutions/<path>/KEY.md`                                                           | the runner locks each answer at its percent sign, explains that case, and compares how sure the learner was with the results                                                                                |
| 14, review               | `REVIEW.md`, `change.diff`; `solutions/<path>/KEY.md`                                            | the runner counts planted problems found and false alarms, from the first submission                                                                                                                        |
| 15, first move           | `FIRST.md`; `solutions/<path>/KEY.md`                                                            | the runner shows what each chosen check returns, and the reference order at the end                                                                                                                         |

Staged exercises: the test file of every stage after the first has a comment
above its first test that starts `// Stage N` and says what the stage asks for.
The runner prints it when the stage opens, and again on each failed run if it
has at most 15 lines. When later work breaks an earlier stage, the runner says
so and shows the comment of the stage the learner had reached, by the same rule.
Every `reference/stageN/` holds the same files as the one
before, plus any new ones, and a file that no stage changes can be left out of
all of them. The learner's run type-checks the tests of a stage only when that
stage opens, so they may use names that the code of an earlier stage does not
have. `verify stages` checks the comments and the files, and then runs the
exercise with each reference in turn as a learner does: `reference/stageN/` has
to pass stage N and open the next one. A file that the learner writes and that is not code, such as
an `ANSWER`, comes from the solution.

When a stage needs something that one system does not have, its tests are skipped
there, and its opening comment has a line `// Skipped on windows: <why>`. The runner
prints that after the pass, so that nobody takes the stage for tested. `verify wrong`
does not ask there for a failure of a test that was skipped.

Judging exercises (`NN_choose_<setting>`): `compare/` holds `a/`, `b/`,
`a_changed/`, `b_changed/`, `change.md`, `reasoning.md` (which writes `{a}`
and `{b}`, because the runner swaps labels) and `testdata/*.test.ts` for
the change. A file that is the same in `a/` and `b/` is shown once, or only by
name when the learner has the same one. Both designs still need all their files
on disk. Both designs are ones that a good programmer could choose. Each judgement chapter has one
where the simpler design wins and one where the structured one does, and
`reasoning.md` says under what change the other would win.

Recall exercises (`NN_recall_<setting>`) are numbered last in their
chapter, after the mixed exercise. The plan is in [recall.md](recall.md).

## Exercises without code to fix

In nearly every other exercise something is broken, and a learner who has done
two hundred of them has learned that there is always a bug. Triage, review and
first-move exercises ask the question that comes before the fix: is anything
wrong here, and where would you look? They have no code to edit, no test and no
marker. The learner answers in a Markdown file, and the runner compares the
first answers with `solutions/<path>/KEY.md`. Copy the format from these three:

| Kind                                                     | File                       | Model                                   |
| -------------------------------------------------------- | -------------------------- | --------------------------------------- |
| Triage: is each snippet fine, broken, or does it depend? | `TRIAGE.md`                | 13_async_control/07_triage_library_desk |
| Review: comment on a pull request                        | `REVIEW.md`, `change.diff` | 17_http_client/08_review_bike_deposits  |
| First move: which check first, and what will it show?    | `FIRST.md`                 | 18_http_server/08_first_page_hangs      |

- **The key is proven.** A wrong key teaches a wrong instinct. Each triage case
  has a directory `solutions/<path>/testdata/proof/cNN/` that holds the snippet
  line for line, with a `*.test.ts` that passes when the key is right: for a
  broken snippet it asserts the wrong result. Leave `export` out of the snippet
  and put `export { name };` at the end of the proof file. A `depends` case has
  one test for each answer. A review keeps the code in `testdata/before/` and
  `testdata/after/`, where `after` passes its own tests, and proves every problem
  and every fine line in `testdata/proof/`. A first move needs no proof, but one
  that is there has to pass.
- **`change.diff` is generated** with `node runner/main.ts render <name>`. It
  shows each changed file whole. Render again after every edit to the two trees,
  and check the line numbers in `KEY.md` and the solved `REVIEW.md`.
- **25% to 45% of the cases are fine**, and at least half of those look wrong. A
  review has two problems or more, and at least one line that looks odd and is
  fine. A learner who flags everything has to lose points.
- **The titles, the text and the hints give nothing away.** The text above a
  snippet states what it is for, where its input comes from and what is promised,
  so that the verdict follows from facts and not from guessing what the author
  had in mind. For "depends", exactly one fact is open and every other one is
  stated. For "broken", state the fact that makes the failure happen, unless the code fails
  every time. The runner asks a learner who said "broken" to a "depends" for exactly that
  sentence. For the other verdicts, no stated fact leaves room for another answer.
  When a verdict needs a coincidence, the text says how often it happens.
- **Every case stands alone**, because the drill shows it without its
  neighbours. `verify judgement` rejects "case 3" in a text or a key. The runner
  prints a key before the next case, so a key does not name what would flip its
  verdict when a later case in the set does exactly that.
- **No pattern to guess.** Vary the counts from set to set, with 0 to 3 `depends`.
  When two cases look alike, the second one sometimes keeps the verdict of the
  first. Avoid titles such as "again" or "next version".
- **`KEY.md` is read by the runner.** Its headings are `## 3` in a triage,
  `## stock.ts:50` or `## stock.ts:61-63` in a review, and `## a`, `## cause 1` and
  `## order` in a first move. The fields stand right below the heading, one per line,
  as `name: value`. Write the values bare, without braces, quotes or backticks:

  ```text
  ## stock.ts:50
  kind: problem
  also: 48, 61-63, reminders.ts:31-32
  cue: weak-test
  ```

  `verify judgement` names the file, the line and each entry that it cannot read.
- **A review key has four kinds**: `problem`, `fine`, `style` for what is not worth a
  comment, and `extra` for a fair remark that is not one of the planted problems. An
  extra needs a cue and never changes the score. A problem has several
  sensible lines: where it starts, where the missing call belongs, and where it
  shows. List them all with `also: 50, 61-63` below `kind:`. Lines in another file of
  the change count too: `also: 50, reminders.ts:31-32`. Use that when the problem is in
  one file and its cause in another, such as a test that defends a mistake in the code.
  `verify judgement` refuses a file that `change.diff` does not show and a line beyond
  the end. A comment one line off still
  counts for a problem or an extra, but not for a fine or style entry.
  A line may stand under several problems. A comment there counts for one of them,
  and the runner lists the others as "to check". No line may belong to a problem and
  to a fine entry.
- **Prove a claim under the conditions of the text**: the same client, limits and
  settings.
- **A library feature that no earlier chapter shows** gets one sentence of
  explanation.
- **Only earlier chapters.** A learner must be able to judge each case with what
  they have met so far.
- **The explanation is the lesson.** In 60 to 130 words, say what gave it away,
  and then either what would make the opposite answer right or how the real thing
  looks messier, whichever teaches more. Use the numbers of the case, not general advice.
- **Causes in a first move are all plausible**, and the key says which evidence
  rules each one out. The first check leaves at least two of them open, all numbers
  agree with each other, and the message does not use the words of the right cause.
  The explanation of a wrong cause never states the result of a check, which the
  learner may not have run; it ends in the question to ask next. The wording of a
  check does not point at the best first move, and its result contains only what
  that check can show. Checks have a price. A check that
  finds the answer at fifty times the cost is listed, and the key says what it
  would have cost. The solved `FIRST.md` takes exactly the moves in the key's
  `order`.
- **Every case has a cue** from [instincts.md](instincts.md). Add the exercise to
  the cue's row. Each cue needs four exercises in three chapters, and
  `verify judgement` without a name fails until it has them.
- They go after the chapter's mixed and judging exercises and before its recall
  exercises. Renumber those in both trees and in [recall.md](recall.md).
- `biome check --write` formats Markdown too, so run it on the new files in both
  trees. It skips `testdata/proof`, `before` and `after`.

`drills/<chapter>/` holds 4 to 12 more triage cases in the same format, without
the answer fields. `npm run drill` asks five at a time once the chapter is
finished, so the learner meets them without a label. A bank mixes at least three
cues, because the first explanation would answer the rest of a bank with only
one, and a cue has at most four cases there unless the chapter is about it. A
word such as "the author", or how often something happens, must not stand only
in cases with the same verdict. One drill can ask two cases of the same cue, so a
key explains its own case and never states the rule that solves another one.

## A chapter

- The row for a chapter in `guides/chapters.md` understates it: say what the exercises
  touch, in one line, and nothing that a learner could not confirm afterwards.
- Exercises go from easy to hard. The first one is nearly solved.
- At least one exercise on a mistake people often make, such as `||` eating
  a 0, and at least one predict-first exercise.
- `NN_mixed_<topic>` needs this chapter and at least one earlier one. From
  08_json on, a recall exercise follows it, after any triage, review or
  first-move exercise.
- Order: language chapters (01 to 24), library and web (25, 26), idioms,
  instinct and tooling (27 to 29), types that rule out mistakes (30),
  other protocols than REST (31), latest (32), then on_your_own (33).
- A chapter whose ideas are judgement calls gets a README with the decision
  rule and its judging exercises.
- The chapter latest follows its own rule: [latest.md](latest.md).
- 33_on_your_own comes last and has no mixed and no recall exercise. No list, guide
  or README says more about 33_on_your_own/01_twelve_places than its change request
  does. What a learner has to notice there is the exercise.

## Checking it

```
node runner/main.ts verify shipped     # every exercise fails and has its marker
node runner/main.ts verify solutions   # every solution passes
node runner/main.ts verify done        # Done when names what the tests import
node runner/main.ts verify headers     # solution headers match
node runner/main.ts verify hints       # 2 to 4 hints each
node runner/main.ts verify compare     # judging designs and their changes pass
node runner/main.ts verify stages      # stages have instructions, and each reference passes its stage
node runner/main.ts verify wrong       # the tests reject every known wrong solution
node runner/main.ts verify sound       # the tests accept every stored sound design
node runner/main.ts verify judgement   # keys, proofs, drills and the cue table
node runner/main.ts verify paths       # every exercise named in a text exists
npm run test:runner                    # the runner's own tests
npx biome check                        # formatting everywhere, lint outside exercises/
```

Each verify mode also takes a chapter or a name, such as
`node runner/main.ts verify solutions 03_loops`.

`verify paths` reads the guides, the READMEs, the comments in code and every
document of an exercise, and looks for names such as `03_loops/02_entries`,
`03_loops/02` and `02_entries`. A name alone must belong to the same chapter, or
to one that the same line names. Write such a name when you mean another
exercise. The check does not see "exercise 02" or "chapter 03", and it cannot
know whether an exercise that exists is the one you mean. After you renumber a
chapter, read those yourself.

Read the failure of a new exercise before you call it done, and check that
it fails for the idea, not for something incidental. CI runs all of these.

If you change the exercises, run `npm run hooks` once in your clone. It turns on
the git hooks. Before a commit they run Biome, the type check and the quick
modes `hints`, `done`, `headers` and `paths`. They check the form of the commit
message, such as `fix: name the failing test in the hint`. Before a push they
run the runner's tests, `verify shipped` and `verify solutions`, which take
minutes. Run the other modes yourself.

Do not turn the hooks on in a clone in which you solve the exercises: they
refuse a push with a solved exercise. `npx lefthook uninstall` removes them, also
those that an older `npm install` put there.

## Definition of done

The commands above check what a machine can see. An exercise is done when all of
this is true as well:

1. **One idea.** You can say in one sentence what the learner can do afterwards,
   and no other exercise already teaches it.
2. **Nothing assumed.** Every name, form and word that the learner needs was
   shown in an earlier exercise, or is in this header, the chapter README or a
   hint. Ask of each step: where did the course tell me this?
3. **Nothing hidden.** `Done when` states everything the tests demand,
   including an exact message or form.
4. **The likely mistake was tried.** You ran the most natural wrong answer. The
   failure names its cause, and the answer is stored under `wrong/`.
5. **The hints work.** Followed literally and in order, they lead to a passing
   test. No early hint, message or stage gives a later one away.
6. **Other good answers pass.** The tests check behaviour, not your way of
   writing it. If there is a second sound design, it is stored under `sound/`.
7. **Somebody else solved it.** A person who did not write it got through with
   the text and the hints alone, and what stopped them is fixed.

A chapter is done when its exercises are, when they build on each other in order,
and when all the checks above pass for the whole repo.
