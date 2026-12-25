# Compiler config: what runs your TypeScript

This repo runs on four tools, each doing one job. Knowing which tool owns
which job tells you where to look when something breaks.

| Job             | Tool                          | What it does here                                                           |
| --------------- | ----------------------------- | --------------------------------------------------------------------------- |
| Run the code    | Node 26                       | Strips the types from each `.ts` file and runs what is left. No build step. |
| Check the types | TypeScript 7 (`tsc --noEmit`) | Reads every file and reports type errors. Emits nothing.                    |
| Run the tests   | `node:test`                   | The test runner and assertions built into Node.                             |
| Lint and format | Biome                         | One binary, no plugins. Tabs, double quotes.                                |

## Node runs TypeScript by deleting the types

Since Node 23.6, `node app.ts` works. Node does not type-check: it replaces
the type annotations with spaces and runs the JavaScript underneath. A type
error does not stop the program, so `tsc` runs separately, in your editor, in
the runner and in CI (continuous integration), where a server repeats the
checks after every push.

Deleting types only works for syntax that is nothing but types. A few
TypeScript features generate code instead: `enum`, `namespace` with values,
parameter properties (`constructor(private db: Db)`), and `import x =
require()`. Node refuses them, and the `erasableSyntaxOnly` option makes
`tsc` refuse them too. Exercises 02 and 03 show what to write instead.

For a library you publish, you still compile to `.js` and `.d.ts`, because
consumers may not run Node 26. That is `tsc` with emit turned on and
`rewriteRelativeImportExtensions`, which turns your `./x.ts` imports into
`./x.js` in the output.

## TypeScript 7

TypeScript 7 is the compiler ported from JavaScript to Go: same language,
about ten times faster on large projects. 7.0 shipped no programmatic API,
so tools that drive the compiler from JavaScript (typescript-eslint's
type-aware rules, ts-jest) had nothing to build on. 7.1 ships one
(`typescript/sync`, `typescript/async` and `typescript/ast`), which chapters
27 and 29 use. It is not the API of TypeScript 6, so a tool has to be ported
before it works with 7. This repo needs none of them: it lints with Biome,
which has its own parser, and tests with `node:test`, which needs no compiler
at all.

## es2026, and why this repo still says esnext

TypeScript 7.1 makes `es2026` a stable value for `target` and `lib`, and
the default `target`. A new project that wants a fixed language level can
write `es2026` and leave it there.

This repo stays on `esnext` in `target` and `lib`, because some of what it
teaches is not part of ES2026 yet: `Temporal` for dates and times, and
`using` declarations with `Symbol.dispose` for closing resources. Node 26
runs both, and `esnext` is the setting under which the compiler knows
their types. When they land in a published edition, the repo can pin that
edition instead.

## The flags this repo turns on

`strict` is the floor. On top of it, `tsconfig.json` sets:

| Flag                                              | What it catches                                                                  |
| ------------------------------------------------- | -------------------------------------------------------------------------------- |
| `noUncheckedIndexedAccess`                        | `arr[i]` and `record[key]` might be missing, so their type includes `undefined`. |
| `verbatimModuleSyntax`                            | Type-only imports must say `type`, so Node can strip them file by file.          |
| `erasableSyntaxOnly`                              | Syntax Node cannot strip: `enum`, parameter properties.                          |
| `allowImportingTsExtensions`                      | Imports name the real `.ts` file, as Node needs.                                 |
| `noUnusedLocals`, `noUnusedParameters`            | Dead code, and parameters a refactor left behind.                                |
| `noImplicitReturns`, `noFallthroughCasesInSwitch` | A branch that forgets to return; a `case` that runs into the next.               |
| `noImplicitOverride`                              | A method that replaces a base class's must say `override`, so a rename shows up. |

The other lines describe the surroundings, and a new project for Node needs most
of them too:

| Line                                     | What it says                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------ |
| `module`, `moduleResolution`: `nodenext` | Imports are looked up the way Node does it, so what compiles is also found.          |
| `types: ["node"]`                        | Load the types of `@types/node`. Without it, `node:test` and `process` are unknown.  |
| `noEmit`                                 | Only check. Node runs the `.ts` files, so no `.js` is written.                       |
| `isolatedModules`                        | Refuse code that cannot be translated one file at a time, which is how Node does it. |
| `skipLibCheck`                           | Do not check the `.d.ts` files of packages. You could not repair them anyway.        |

`exactOptionalPropertyTypes` is off here. With it on, `{ name?: string }`
does not accept `{ name: undefined }`, only a missing key. It catches real
bugs in code that treats "missing" and "undefined" differently (chapter 08,
exercise 05), and it makes many library types awkward to use. Turn it on in a
new project if you can.

## Around the code

- **lefthook** runs the checks of this repo before a commit and before a push,
  for people who change the exercises.
- **Conventional commits** (`feat(runner): ...`, `fix(08_json): ...`) let
  git-cliff write the changelog from the history.
- **`.nvmrc`** and `engines` in `package.json` say which Node the project
  needs, so a wrong version fails at install, not halfway through a deploy.
