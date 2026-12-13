# typescriptlings

Small broken TypeScript programs that you fix one at a time, for people who
build for the web. Each one teaches one idea and is checked by the type
checker and `node --test`. The early chapters cover the language, the middle
ones async code, testing, modules and tooling, and the later ones HTTP,
databases, validation, and where things belong in a real service.

## Requirements

- Node 26 or later. Node runs the `.ts` files directly by stripping the
  types, so there is no build step.
- Network access once, for `npm install`. TypeScript 7.0, Biome, Hono,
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
one exercise, and `npm run verify` checks them all. The answers are in
`solutions/`, with the same paths. Look there after you have a passing
answer, to compare yours with ours.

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
| 16_tooling            | the flags this repo turns on, `enum` and parameter properties gone, `--env-file`, JSON imports, ESM paths      |
| 17_http_client        | `fetch` and `res.ok`, untrusted JSON, URLs, timeouts, bounded concurrent requests                              |
| 18_http_server        | `node:http`, then Hono: status codes, middleware order, `onError`, validation, graceful shutdown               |
| 19_databases          | `node:sqlite`: placeholders, `NULL`, row mapping, transactions, a repository                                   |
| 20_stdlib_modern      | `parseArgs`, `fs/promises`, `using`, Temporal, `Intl`, `timingSafeEqual`                                       |
| 21_validation_arktype | one schema for the type and the check, errors as values, constraints, defaults, parsing strings                |
| 22_validation_zod     | the same ideas in zod: `safeParse`, `coerce`, cross-field rules, discriminated unions                          |
| 23_ecosystem          | property tests with fast-check, Hono with a validator, and a map of the libraries worth knowing                |
| 24_architecture       | validate at the edge, config at startup, an injected clock and dependencies, a pure core, retries in one place |
| 25_latest             | what is new in Node 26 and TypeScript 7.0, rebuilt for every release                                           |

Chapters 10, 14, 16, 18, 19, 21, 22, 23, 24 and 25 each have a README
with more background. 10_errors and 24_architecture are about judgement:
read their READMEs before you start them.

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
- One check takes between a tenth and a third of a second; `npm run verify`
  checks all 157 in about 10 seconds on a 6-core laptop. Exercises in
  14_testing, and 23_ecosystem/02, take longer, because the grader runs your
  tests once for each broken copy.
- `watch` re-checks from the exercise you are on. Breaking an earlier one
  again shows up in `npm run list`, not in `watch`.
- `node:sqlite` is a release candidate in Node 26. Its API may still change.
- Linting is Biome, not ESLint. typescript-eslint supports TypeScript below
  6.1, and TypeScript 7.0 ships no compiler API for it to use.
- Untested on Windows. CI runs Linux and macOS.

## Guides

- [Writing an exercise](guides/writing-exercises.md)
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
never checked, or from code in the wrong layer. Like golings, it is not
named after an insect.
