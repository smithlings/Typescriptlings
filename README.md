# typescriptlings

Small broken TypeScript programs that you fix one at a time, for people who
build for the web. Each one teaches one idea and is checked by the type
checker and `node --test`. The early chapters cover the language, the middle
ones async code, testing, modules and compiler settings, then HTTP,
databases, validation, and where things belong in a real service. The last
chapters are about judgement: designing a library and a small web app,
idioms, instinct for bugs, and choosing tools.

## About typescriptlings

typescriptlings teaches what a test can check: syntax, what the platform
does, and a good share of TypeScript's idioms. It cannot grade taste, API
judgement, or debugging something that only breaks under real load. The
judgement chapters (24 to 29) get closer, with predictions, judging
exercises and staged refactors, and they are still young.

Please do not read `list` as a measure of how much you know. A finished
chapter means the tests passed, not that you can use the idea on a problem
nobody wrote an exercise for. No learner has worked through the judgement
chapters yet; that trial is still owed.

## Requirements

- Node 26 or later. Node runs the `.ts` files directly by stripping the
  types, so there is no build step.
- Network access once, for `npm install`. TypeScript 7.1, Biome, Hono,
  arktype, zod and fast-check are dev dependencies; nothing is installed
  globally.

## Usage

```
git clone https://github.com/smithlings/typescriptlings && cd typescriptlings
npm install
npm run watch
```

`watch` opens the first unfinished exercise and re-checks it every time you
save. Open the file it names, read the comment at the top, and follow the
TODO list. When it type-checks and its tests pass, delete the
`// I AM NOT DONE` line and `watch` moves on.

`npm run list` shows progress, `npm run run -- 03_loops/02_entries` checks
one exercise, `npm run hint -- 03_loops/02_entries` shows one more hint each
time, and `npm run verify` checks them all. The answers are in
`solutions/`, with the same paths. Look there after you have a passing
answer, to compare yours with ours.

Some exercises ask more of you than a passing test:

- With a `PREDICT.md`, nothing runs until you answer its questions and
  write `yes` under the last one. The runner keeps your first answers and
  shows them next to what really happened.
- A recall exercise, the last in each chapter from 08 on, brings back an
  idea from an earlier chapter without saying which. After the pass the
  runner tells you.
- A judging exercise has a `CHOOSE.md`. Once your tests pass, the runner
  shows two working designs and asks which you would rather change for a
  coming requirement. Then it shows the change and how each design coped.
  There is no right answer and no score.
- A staged exercise adds tests one stage at a time, and the runner prints
  what each stage cost you next to what it cost our solution.

Your answers and progress are kept in `.typescriptlings/`, which git
ignores.

Some exercises in 27_idioms and 29_tooling check how your code is written
by reading the source. A correct solution written another way can fail
those checks. When that happens the check is wrong, not you, and we are
sorry for the trouble. Copy ours from `solutions/` and compare the two.

## Chapters

| Chapter               | Covers                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| 01_basics             | `const` and `let`, template literals, parsing numbers strictly, graphemes, money in cents                      |
| 02_narrowing          | `typeof`, `??` against `\|\|`, optional chaining, discriminated unions, `never` exhaustiveness                 |
| 03_loops              | `for...of` against `for...in`, `entries()`, labels, closures in loops                                          |
| 04_functions          | defaults, options objects instead of positional booleans, closures, `this`, functions as values                |
| 05_arrays             | references and copies, numeric sort, `toSorted`, `structuredClone`, `reduce` on empty arrays                   |
| 06_objects_classes    | structural typing, `readonly`, `#private`, static factories, composition over inheritance                      |
| 07_maps_sets          | `Map` against plain objects, missing keys, Set methods, `Map.groupBy`, object keys                             |
| 08_json               | parsing to `unknown`, dates, `toJSON`, `bigint`, `undefined` against `null`                                    |
| 09_types              | `unknown` over `any`, type predicates, `satisfies`, branded ids, `as const` instead of `enum`                  |
| 10_errors             | when to let an error pass, add context, handle it, or report it, by layer; `cause`, error classes, results     |
| 11_generics           | type parameters, constraints, `keyof`, generic classes, generators                                             |
| 12_promises           | forgotten `await`, `Promise.all`, `allSettled`, `return await`, `withResolvers`, fire-and-forget               |
| 13_async_control      | `AbortSignal`, `AbortSignal.any`, bounded concurrency, async generators, timeouts that clean up                |
| 14_testing            | you write the tests, graded against broken copies of the code: tables, fakes, `mock.timers`, errors            |
| 15_modules            | named exports, `import type`, `.ts` specifiers, `imports` and `exports` in package.json, cycles                |
| 16_compiler_config    | the flags this repo turns on, `enum` and parameter properties gone, `--env-file`, JSON imports, ESM paths      |
| 17_http_client        | `fetch` and `res.ok`, untrusted JSON, URLs, timeouts, bounded concurrent requests                              |
| 18_http_server        | `node:http`, then Hono: status codes, middleware order, `onError`, validation, graceful shutdown               |
| 19_databases          | `node:sqlite`: placeholders, `NULL`, row mapping, transactions, a repository                                   |
| 20_stdlib_modern      | `parseArgs`, `fs/promises`, `using`, Temporal, `Intl`, `timingSafeEqual`                                       |
| 21_validation_arktype | one schema for the type and the check, errors as values, constraints, defaults, parsing strings                |
| 22_validation_zod     | the same ideas in zod: `safeParse`, `coerce`, cross-field rules, discriminated unions                          |
| 23_ecosystem          | property tests with fast-check, Hono with a validator, and a map of the libraries worth knowing                |
| 24_architecture       | validate at the edge, config at startup, an injected clock and dependencies, a pure core, retries in one place |
| 25_library_design     | a small surface and `exports`, wide in and narrow out, options, overloads, errors as API, not breaking callers |
| 26_web_app            | escaping and XSS, layouts, 422 forms, Post/Redirect/Get, session cookies, cross-origin checks, a notes app     |
| 27_idioms             | habits from other languages rewritten the TypeScript way, and finding the answer in the type declarations      |
| 28_instinct           | predicting, breaking input, minimising, naming the culprit, blast radius, composition bugs, staged refactors   |
| 29_tooling            | bisect, CPU profiles, lint config, slow types, a checker on the TypeScript API, coverage, a pre-commit script  |
| 30_latest             | what is new in Node 26 and TypeScript 7.1, extended or rebuilt for every release                               |

Chapters 10, 14, 16, 18, 19 and 20 to 30 each have a README with more
background. 10_errors and 24 to 29 are about judgement: read their READMEs
before you start them. Nothing in `exercises/` or `solutions/` is for
production; 26_web_app in particular hand-rolls security so you can see it,
and its README names the library to use in real code.

## Not included

- Installing Node and setting up an editor. Follow
  [nodejs.org/en/download](https://nodejs.org/en/download).
- The type system for its own sake: conditional, mapped and recursive types.
  [type-challenges](https://github.com/type-challenges/type-challenges) does
  that well.
- Front-end frameworks, the DOM and bundlers. The exercises run in Node.
- A guided course. The exercises assume you read the comment at the top of
  each file, with the [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
  or a book alongside.

## Known quirks

- Your editor reports errors under `exercises/`. They are the exercises.
- One check takes between a tenth and a third of a second. Exercises in
  14_testing and 23_ecosystem/02 take longer, because the grader runs your
  tests once for each broken copy, and so does 29_tooling/04, whose slow
  type is the exercise.
- `watch` re-checks from the exercise you are on. Breaking an earlier one
  again shows up in `npm run list`, not in `watch`.
- `node:sqlite` is a release candidate in Node 26. Its API may still change.
- Linting is Biome, not ESLint. TypeScript 7.0 shipped no compiler API for
  typescript-eslint to use; 7.1 ships one (`typescript/sync`), which
  27_idioms and 29_tooling use directly.
- 27_idioms/11 counts declarations in `@types/node`, which is pinned to
  an exact version so the answer does not move.
- The CPU profile in 29_tooling/02 and the slow type in 29_tooling/04 were
  measured in a sandbox; numbers on your machine will differ.
- CI now includes Windows, but no one has worked through the exercises on
  Windows yet.

## Guides

- [Writing an exercise](guides/writing-exercises.md)
- [Recall exercises and their plan](guides/recall.md)
- [The latest chapter and its rotation](guides/latest.md)
- [Credits and further reading](CREDITS.md)

## Licence

MIT. See [LICENSE](LICENSE).

## Lore

The name and the format come from [rustlings](https://github.com/rust-lang/rustlings),
by way of its sibling [golings](https://github.com/smithlings/golings), whose
chapter list this one started from. Where Go and TypeScript differ, the
chapters follow TypeScript: goroutines and channels became promises and
abort signals, and three chapters were added for validation and
architecture, because most bugs in a web service come from data that was
never checked, or from code in the wrong layer.

Have fun learning!
