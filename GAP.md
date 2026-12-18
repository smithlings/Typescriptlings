# typescriptlings: the gap to the lecturer spec, and TypeScript 7.1

Written 2026-12-18 against `master` at 3f93cd3. Not committed.

Measured against `prompts/lecturer-lings.md`, `prompts/base-smithlings.md`
and golings (`../golings-grml`) as the reference build.

## Status, 2026-12-19

Sections 1 to 5 and 7 (items 1 to 7) are done in the working tree, not
committed: TS 7.1.2, the runner gates and verify modes, `Done when:`,
hints, predict-first in every chapter, recall round one (`guides/recall.md`),
judging exercises, and chapters 25_library_design to 29_tooling. 16_tooling
is now 16_compiler_config and latest is 30_latest. 241 exercises; every
verify mode, the runner tests, the runner typecheck and `biome ci` pass.

Still open: recall round two, a learner trial, a real Windows run, and a
check of whether typescript-eslint now supports TS 7.1.

## Summary

typescriptlings is a sound **syntax and library** repo: 25 chapters, 157
exercises, each fails as shipped and each solution passes, with a working
mutant grader for 14_testing. It has almost none of the **judgement**
layer the org exists for. Golings has it; typescriptlings stops where the
house law says a -lings repo "has stopped halfway".

| Area                                        | golings                                | typescriptlings                                            |
| ------------------------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Exercises                                   | 239                                    | 157                                                        |
| `HINTS.md`                                  | 253                                    | 0                                                          |
| `PREDICT.md` (gate 1)                       | 118                                    | 0                                                          |
| Recall exercises (`RECALL.md`)              | 28                                     | 0                                                          |
| Judging exercises (`compare/`, `CHOOSE.md`) | 17                                     | 0                                                          |
| `ANSWER` (gate 4) / `LOG.md` (gate 10)      | 7 / 2                                  | 0 / 0                                                      |
| Staged exercises (gates 5, 6)               | yes                                    | no                                                         |
| Mutant grading (gate 9)                     | yes                                    | yes (14_testing, 23/02)                                    |
| `Done when:` lines                          | yes                                    | 0                                                          |
| Runner commands                             | watch, list, hint, run, 7 verify modes | watch, list, run, verify, verify solutions, verify shipped |
| Idioms / instinct / tooling chapters        | 24, 25, 26                             | none (16_tooling is config flags)                          |
| Library design chapter                      | 22                                     | none                                                       |
| Web app chapter                             | 23                                     | partial (17, 18, 23/03)                                    |
| `guides/recall.md`                          | yes                                    | no                                                         |
| `.gitattributes` eol=lf, Windows CI         | yes / planned                          | no / no                                                    |
| Behind-upstream hook                        | `scripts/behind.sh`                    | no                                                         |

## 1. Exercise format

### 1.1 Headers name the repair

Every exercise has a `TODO:` list (157 of 157). The spec allows TODO lists
only in chapters 01 to 06; after that the header states the problem and
ends in `Done when:`. Today the TODOs are often the fix itself, e.g.
`02_narrowing/04`: "Switch on the tag so each case reads only its own
fields", and `24_architecture/01`: "Parse the body in createTodo and answer
400 for anything invalid. Change TodoService.create to take a NewTodo."

Work:

- Add a `Done when:` line to all 157 headers, naming every export the
  tests use, stated as behaviour.
- Delete the TODO list from chapters 07 onward; reword 01 to 06 so the
  TODO names the step, not the code.
- Rewrite `guides/writing-exercises.md`. It currently _requires_ a TODO
  list and says "the learner should be able to solve the exercise from the
  header alone", which contradicts "solvable but not copyable".

### 1.2 Test messages name the fix

The guide encourages messages that explain why ("`|| treats 0 and "" as
missing; ?? does not`"), which is allowed. Some go further and name the
repair: `24_architecture/01` says "reject it in the handler with a 400".
Roughly 26 assertion messages contain "use", "add", "switch to" or
"instead". Each needs reading; the fix-naming ones move into `HINTS.md`.

### 1.3 No hints

No `solutions/<path>/HINTS.md` anywhere. Needed: 157 files, 2 to 4 `## `
sections each, far to near, plus `hint <name>` in the runner and
`verify hints` in CI.

### 1.4 Headers do not always say why or cite a source

House law: every header says what the rule prevents and cites its source,
and `CREDITS.md` covers every chapter. `CREDITS.md` has 7 sections for 25
chapters. Audit both.

## 2. Runner

`runner/` is 299 lines: watch, list, run, verify, verify solutions, verify
shipped. Missing, per `lecturer-lings.md` "The runner" and golings'
`cmd/golings` and `internal/`:

| Command or gate             | Purpose                                                                                                           | golings source to port                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `hint <name>`               | one more hint section each call, state in `.typescriptlings/`                                                     | `cmd/golings/hint.go`                      |
| `verify hints`              | 2 to 4 sections per exercise                                                                                      | `main.go verifyHints`                      |
| `verify done`               | every `Done when:` names what the tests import                                                                    | `internal/donewhen`                        |
| `verify headers`            | solution headers equal exercise headers                                                                           | `cmd/golings/headers.go`                   |
| `verify compare`            | both designs and both changed designs pass                                                                        | `main.go verifyCompare`                    |
| Gate 1, `PREDICT.md`        | run nothing until headings and the final "yes" are filled; store the first answer; show it beside the real output | `internal/predict`                         |
| Gates 5, 6, stages and cost | add `stages/N/*.test.ts` after N-1 passes; print lines and files changed against the reference                    | `cmd/golings/perf.go`, `internal/linediff` |
| Gate 12, `CHOOSE.md`        | after the pass, show both designs in random order, the change and how each coped                                  | `internal/choose`                          |
| Recall readout              | print `RECALL.md` after the pass                                                                                  | `main.go`                                  |
| State dir                   | `.typescriptlings/`, gitignored                                                                                   | `.golings/`                                |

Also:

- `exercises()` treats any directory with a `*.test.ts` as an exercise.
  Stages and `compare/` need it to skip `stages/` and `compare/` the way it
  already skips `mutants/`.
- Exhaustive tests for the runner itself (house law). There are none:
  golings has `*_test.go` for every internal package.
- CI and lefthook run only `verify solutions` and `verify shipped`. Add
  the four new verify modes to both.
- `.gitattributes` with `* text=auto eol=lf`; CRLF-tolerant line splitting
  in test helpers; `windows-latest` in the CI matrix.
- Optional: a lefthook `post-merge`/`pre-push` check that says when the
  learner is behind upstream (golings `scripts/behind.sh`).

## 3. Missing chapters

The house law orders a language repo as: language chapters, then library
and web chapters, then idioms, instinct and tooling, then latest.

| Needed         | Status        | Notes                                                                                                                                                                                                                                                                                                                                                                           |
| -------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Library design | missing       | API surface, `exports` map as contract, doc comments with runnable examples, semver, not breaking callers, overloads against unions. Some of 15_modules/05 belongs here.                                                                                                                                                                                                        |
| Web app        | partial       | 18_http_server is endpoints. Missing: HTML escaping and XSS, form errors with 422, Post/Redirect/Get, sessions and cookies, CSRF, and a multi-file small app to debug. Hono with JSX or `html` tagged templates, in-process.                                                                                                                                                    |
| Idioms         | missing       | Untidy code that hides a bug, gate 7 via a Biome rule or a TypeScript-API check, plus a hidden edge case. TS-specific habits from other languages: Java getters and classes for everything, `any` escape hatches, index loops, `enum`, `throw` strings, boolean flags. One investigation exercise into the lib `.d.ts` files (gate 4).                                          |
| Instinct       | missing       | Unhandled rejections, event-loop ordering (predict), microtask vs timer, shrinking a bug (gate 3), fast-check counterexamples (gate 2), composition failures under `mock.timers` (gate 8), a debugging log paired with gate 3 or 4, blast radius, staged refactor (gates 5, 6).                                                                                                 |
| Tooling        | rename/rework | 16_tooling teaches config flags, which is syntax. Judgement tooling starts from the problem: `git bisect run` over a shipped bundle, `node --cpu-prof` and naming the hot function (gate 4), a Biome config that catches exactly the planted problems (gate 11), a small checker built on the TS 7.1 API (gate 11, see section 5), `tsc --extendedDiagnostics` for a slow type. |

24_architecture is the closest thing to judgement today. It has no gates
beyond tests; it should gain judging exercises and stay as a chapter, or
fold into the new ones.

Each judgement chapter needs at least one judging exercise where the
simpler design wins and one where the structured one wins, with
`reasoning.md` using `{a}` and `{b}`.

## 4. Sequence work across existing chapters

- **Predict-first in every chapter from 01.** None exist. Good targets:
  01 (`0.1 + 0.2`, `parseInt("08")`), 02 (`||` vs `??`), 03 (`for...in`
  on an array), 04 (`this` in a callback), 05 (`[10, 9, 1].sort()`), 08
  (`JSON.stringify` of `undefined`, `Date`, `Map`), 12 (ordering of
  `await` and `then`), 13 (abort timing).
- **Recall from the middle of the course.** One `NN_recall_<setting>` as
  the last exercise of each chapter from about 08 to the tooling chapter,
  then round two. Write `guides/recall.md` with the plan table. Note the
  spec says recall is "numbered last" while every chapter also "ends with
  one mixed exercise"; golings puts recall after mixed. Follow golings.
- **Gotcha coverage** is good already (forgotten `await`, `reduce` on empty
  arrays, loop closures). Keep it.
- **README.** Add an "About" section in the golings style: what a green
  `list` does and does not prove, the apology for source-reading checks,
  and that a learner trial is still owed.

## 5. TypeScript 7.1

TypeScript 7.1.2 is `latest` on npm (`next` is 7.2.0-dev). I installed it in
a scratch copy of the repo with Node v26.15.0 and ran the checks:

```
Version 7.1.2
All 157 in solutions/ pass.
All 157 fail as shipped.
```

So the bump is not blocked. What it changes:

### 5.1 Required

1. `package.json`: `"typescript": "^7.1.2"`. Regenerate the lockfile.
2. README, `guides/latest.md`, `guides/writing-exercises.md` and the
   `25_latest` README title: "TypeScript 7.0" becomes "7.1". The latest
   chapter is Node 26 plus TS 7.1; Node did not move, so per
   `guides/latest.md` this is a TypeScript-only rotation.
3. **Lib declarations moved.** Probed with `--lib esnext`:

   | API                              | TS 7.0       | TS 7.1 esnext               | Node 26.15 runtime |
   | -------------------------------- | ------------ | --------------------------- | ------------------ |
   | `Iterator.concat`                | not declared | declared                    | yes                |
   | `Math.sumPrecise`                | not declared | declared                    | **no**             |
   | `JSON.rawJSON`, `JSON.isRawJSON` | not declared | declared                    | yes                |
   | `Temporal`                       | esnext only  | esnext only (not in es2026) | yes                |
   - `Iterator.concat` now meets the guide's "new" rule (runs unflagged
     and typed for the first time). It joins 25_latest and comes off the
     "left out" list. Destination: 03_loops.
   - `JSON.rawJSON` (ES2026, "JSON.parse source text access") likewise.
     A natural exercise: round-tripping a `bigint`
     or a large id without precision loss. Destination: 08_json, next to
     `04_bigint`.
   - `Math.sumPrecise` is now typed but Node 26 does not ship it. It stays
     left out; reword the reason ("typed in 7.1, not in Node 26").
4. **`es2026` is a stable target and lib, and the new default target.**
   Decide whether tsconfig stays on `esnext` (needed for Temporal and
   `using`) or pins `es2026` plus `esnext.temporal` and
   `esnext.disposable`. Staying on `esnext` is simpler and matches the
   chapter's purpose. Mention it in 16_tooling.
5. **Rotation per `guides/latest.md`**, since the latest chapter rebuilds
   on any release the repo moves to: move 01 to 06 into their destination
   chapters as tabled, delete `07_mixed_tag_search`, rewrite headers from
   "New in ES2025/2026" to a plain explanation, renumber, then build the
   new chapter. With Node unchanged, the honest new content is thin
   (`Iterator.concat`, `JSON.rawJSON`, any 7.1 type-system change), so
   consider whether a TS minor justifies a full rotation or only additions.
   The guide does not say; it should.

### 5.2 Worth teaching from 7.1

- **Import attributes in ambient module declarations** and the stable
  `with { type: "json" }` path: fits 16_tooling/05_json_import.
- **`--disableDynamicImportExtensionRewriting`**: only relevant with
  `rewriteRelativeImportExtensions`, which this repo does not emit. Note
  it, do not build an exercise.
- **Source-phase imports** (`import source x from`): Node 26 has no wasm
  source-phase support for typical web work. Leave out, with the reason.
- **Content mappers** (Vue, Svelte, Astro, MDX): front-end framework
  tooling, which the README already excludes.
- **TS5112.** `tsc file.ts` in a directory with a `tsconfig.json` now
  errors and asks for `--ignoreConfig`. Any exercise text or README that
  shows `tsc somefile.ts` needs the flag or a `-p`. The runner already uses
  `-p`, so it is unaffected.

### 5.3 The 7.1 programmatic API unblocks the tooling chapter

The README's Known quirks say typescript-eslint cannot run because "TypeScript
7.0 ships no compiler API". 7.1 ships a new, split programmatic API for
syntactic and semantic analysis. That changes two things:

- The quirk text is out of date. Check whether typescript-eslint has
  released support for the 7.1 API before saying so; if not, reword to
  "7.1 ships an API; typescript-eslint does not use it yet".
- Gates 7 and 11 become possible without regex: an idiom check that walks
  the AST, and a tooling exercise where the learner writes a small checker
  that reports exactly the planted problems in a corpus (the TS twin of
  golings 26's go/analysis exercise). Probe the API's stability before
  building on it; if it is marked experimental, say so in the exercise.

## 6. Honest limits still owed

- No learner trial. The repo is not finished without one.
- Windows untested (README admits this). Add it to CI.
- `node:sqlite` is RC in Node 26; already noted.
- Any profile or bisect fixture made in a sandbox must be labelled
  synthetic where it sits.

## 7. Suggested order

1. TS 7.1 bump (section 5.1 items 1 to 4). Small, verified to pass.
2. Runner: `hint`, `verify hints`, `verify done`, `verify headers`, state
   dir, runner tests, `.gitattributes`, Windows CI.
3. Header pass over all 157: `Done when:`, TODO fade, fix-naming messages
   out, `HINTS.md` in.
4. Gate 1 in the runner, then a predict-first exercise per chapter.
5. Recall plan and round one.
6. Stages, cost and `CHOOSE.md` in the runner; then the library, web app,
   idioms, instinct and tooling chapters with judging exercises.
7. Latest-chapter rotation for 7.1 (or 7.2 / Node 27, if they land first).
8. README "About", CREDITS audit, learner trial.

## Sources

- [Announcing TypeScript 7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/)
- [Announcing TypeScript 7.1 Beta](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-beta/)
- [Visual Studio Magazine: 7.1 beta, import attributes](https://visualstudiomagazine.com/articles/2026/10/23/typescript-7-1-beta-improves-support-for-embedded-code-import-attributes.aspx)
- Local probe: `npm view typescript dist-tags`, `tsc --help --all`, and
  `verify` runs against 7.1.2 in a scratch copy.
