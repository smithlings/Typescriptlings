# Writing an exercise

Use chapter 01 as the model for new exercises.

## Layout

```
exercises/NN_chapter/NN_idea/idea.ts        the file the learner edits
exercises/NN_chapter/NN_idea/idea.test.ts   the checker, which the learner reads
solutions/NN_chapter/NN_idea/...            the same files, solved, marker removed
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
2. A header comment of 3 to 20 lines at the top: what the idea is, when to
   reach for it and why, the minimal syntax as a short example that is not
   the answer, and a numbered TODO list. The learner should be able to
   solve the exercise from the header alone. The "when and why" is the part
   that builds judgement, which is why the limit is 20 lines rather than
   golings' 15. Aim for 15.
3. The code is broken in one place, and the break is the idea being taught.
   It shows up as a type error or a failing test. Do not hide typos for the
   learner to find. A type error that names the idea ("'graphemes' is
   declared but never read") is a fair hint.
4. Names from real programs: invoices, webhooks, log lines, HTTP routes. Use
   the reserved `example.com` and `.invalid` domains for hosts.
5. The file is Biome-clean as shipped: tabs, double quotes.

## The test file

- `node:test` and `node:assert/strict`, nothing else.
- Test titles are sentences stating the behaviour a user relies on: "a
  missing user is a 404 and is not logged", not "getUserHandler works".
- Failure messages say what was expected and, where it helps, why:
  `"|| treats 0 and \"\" as missing; ?? does not"`.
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

## A chapter

- Exercises go from easy to hard. The first one is nearly solved.
- At least one exercise on a mistake people often make, such as `||` eating
  a 0.
- The last exercise is `NN_mixed_<topic>`, and it needs this chapter and at
  least one earlier one.
- A chapter whose ideas are judgement calls (10_errors, 24_architecture)
  gets a README with the decision rule.
- The final chapter, latest, follows its own rotation rule:
  [latest.md](latest.md).

## Checking it

```
node runner/main.ts verify shipped     # every exercise fails and has its marker
node runner/main.ts verify solutions   # every solution passes
npx biome check                        # formatting everywhere, lint outside exercises/
```

Read the failure of a new exercise before you call it done, and check that
it fails for the reason its TODO names.
