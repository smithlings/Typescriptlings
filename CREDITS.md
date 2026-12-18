# Credits

These are the sources this repo was built from: where the ideas came from,
what the exercises were checked against, and the libraries it depends on.
No text or example code was copied from any of them. Every exercise was
written for this repo.

## Where the chapter list came from

The chapter list started as [golings](https://github.com/smithlings/golings)'
list, itself built from the table of contents of _Go Programming Language
For Dummies_. Where Go and TypeScript differ, the chapter follows
TypeScript:

| golings chapter                                 | Covered in                                                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 01_basics, 02_decisions, 03_loops, 04_functions | 01 to 04. Decisions became narrowing, because narrowing a union is TypeScript's `if`                              |
| 05_slices, 06_structs, 07_maps                  | 05_arrays, 06_objects_classes, 07_maps_sets                                                                       |
| 08_json                                         | 08_json                                                                                                           |
| 09_interfaces                                   | 09_types, and structural typing in 06_objects_classes                                                             |
| 10_errors                                       | 10_errors, rewritten for exceptions, `cause` and result unions                                                    |
| 11_generics                                     | 11_generics                                                                                                       |
| 12_goroutines, 13_channels                      | 12_promises, 13_async_control                                                                                     |
| 14_testing                                      | 14_testing, with mutants in place of build tags                                                                   |
| 15_packages_modules, 16_project_layout          | 15_modules, 16_compiler_config. Layout in Node lives in `package.json` (`imports`, `exports`), so it went into 15 |
| 17_http_client, 18_http_server, 19_databases    | 17 to 19                                                                                                          |
| 20_stdlib_modern                                | 20_stdlib_modern                                                                                                  |
| 21_ecosystem                                    | 21_validation_arktype, 22_validation_zod, 23_ecosystem                                                            |
| 22_library_design                               | 25_library_design                                                                                                 |
| 23_web_app                                      | 26_web_app, in Hono with `hono/html`                                                                              |
| 24_idioms                                       | 27_idioms                                                                                                         |
| 25_instinct                                     | 28_instinct                                                                                                       |
| 26_tooling                                      | 29_tooling                                                                                                        |
| 27_latest_stdlib                                | 30_latest                                                                                                         |
| none                                            | 24_architecture, new here                                                                                         |

[BunTypescriptlings](https://github.com/grmlqSOTFTtk/Typescriptlings) covers the type system
(utility, mapped and conditional types) and was the reference build for the
runner. This repo does not repeat its chapters.

## Format

- [rustlings](https://github.com/rust-lang/rustlings): small broken
  programs, a watch mode, and the `I AM NOT DONE` marker.

## Documentation used to write and check the exercises

- [Node.js API documentation](https://nodejs.org/api/), in particular
  [Modules: TypeScript](https://nodejs.org/api/typescript.html) (type
  stripping, `erasableSyntaxOnly`), [Test runner](https://nodejs.org/api/test.html)
  (`mock.fn`, `mock.timers`), [SQLite](https://nodejs.org/api/sqlite.html),
  [util.parseArgs](https://nodejs.org/api/util.html#utilparseargsconfig) and
  [Modules: packages](https://nodejs.org/api/packages.html) (`imports`,
  `exports`, self-reference)
- [Node.js 26 release notes](https://nodejs.org/en/blog/release/v26.0.0)
- [The TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
  and the [tsconfig reference](https://www.typescriptlang.org/tsconfig/)
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/),
  [the 7.1 beta](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-beta/)
  and [the 7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/)
- [MDN JavaScript reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference),
  for every built-in the exercises use
- [TC39 finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md),
  for the spec year of each feature in 30_latest
- The type declarations shipped in `node_modules` for TypeScript 7.1.2,
  `@types/node` 26, Hono 5, arktype 3 and zod 4, which were read before
  writing against each API, because all of them are newer than most
  published tutorials

## Other sources

- [Node.js best practices](https://github.com/goldbergyoni/nodebestpractices),
  sections 1 (project architecture) and 2 (error handling). The layer table
  in 10_errors and the split between expected and unexpected errors come
  from here.
- Alexis King, [Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/),
  2019. The rule in 08_json, 21, 22 and 24 that untrusted data is checked
  once, at the edge, and turned into a type.
- Dave Cheney, [Don't just check errors, handle them gracefully](https://dave.cheney.net/2016/04/27/dont-just-check-errors-handle-them-gracefully),
  2016, through golings: handle an error once, and add context as it goes
  up.
- The [Express error handling guide](https://expressjs.com/en/guide/error-handling.html)
  and the npm registry's release dates for Express 4.0.0 and 5.0.0, for the
  facts in `exercises/18_http_server/README.md`.
- The [plates](https://github.com/grmlqSOTFTtk/plates) service templates:
  "logic in the services, transports only translate", and config parsed
  once at startup, as used in 24_architecture.

## Judgement chapters (24 to 29)

- [golings](https://github.com/smithlings/golings) chapters 22 to 26, the
  model for 25 to 29: the gates, judging exercises, recall and staged
  refactors. The notes-app setup and both judging setups in 26_web_app are
  adapted from golings 23_web_app.
- 25_library_design: the TypeScript handbook's
  [Do's and Don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html),
  [Node.js package entry points](https://nodejs.org/api/packages.html#package-entry-points),
  [Semantic Versioning for TypeScript Types](https://www.semver-ts.org/),
  [Semantic Versioning 2.0.0](https://semver.org/),
  [TSDoc `@example`](https://tsdoc.org/pages/tags/example/),
  [MDN `Error.prototype.cause`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause),
  Dan Vanderkam, _Effective TypeScript_ ("be liberal in what you accept and
  strict in what you produce"), [API Extractor](https://api-extractor.com/),
  [Are the Types Wrong?](https://arethetypeswrong.github.io/), and Hono's own
  `exports` map and `HTTPException`.
- 26_web_app: the Hono docs for the html helper, the cookie helper and the
  CSRF middleware; the OWASP
  [XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
  and [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
  cheat sheets; Filippo Valsorda, [CSRF](https://words.filippo.io/csrf/);
  [MDN Sec-Fetch-Site](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Sec-Fetch-Site);
  [Post/Redirect/Get](https://en.wikipedia.org/wiki/Post/Redirect/Get).
- 28_instinct and 29_tooling: the [git bisect](https://git-scm.com/docs/git-bisect)
  manual, the Node.js [CPU profiling](https://nodejs.org/api/cli.html#--cpu-prof)
  and [test coverage](https://nodejs.org/api/test.html#collecting-code-coverage)
  docs, the TypeScript wiki's
  [Performance](https://github.com/microsoft/TypeScript/wiki/Performance) page,
  the [Biome linter rules](https://biomejs.dev/linter/), and
  [fast-check](https://fast-check.dev/) on shrinking.

## How the exercises are built

Three choices in how the exercises work come from these papers: each header
gives a worked example before the problem, each chapter ends with a mixed
exercise, and the runner does not move on until the current exercise
passes.

- John Dunlosky, Katherine Rawson, Elizabeth Marsh, Mitchell Nathan and
  Daniel Willingham, "Improving Students' Learning With Effective Learning
  Techniques", _Psychological Science in the Public Interest_ 14(1), 2013.
  Practice testing and interleaving.
- John Sweller and Graham Cooper, "The use of worked examples as a
  substitute for problem solving in learning algebra", _Cognition and
  Instruction_ 2(1), 1985.
- Slava Kalyuga, Paul Ayres, Paul Chandler and John Sweller, "The Expertise
  Reversal Effect", _Educational Psychologist_ 38(1), 2003. Why the first
  exercise in a chapter is nearly solved and the last is not.
- Benjamin Bloom, "The 2 Sigma Problem", _Educational Researcher_ 13(6),
  1984. Mastery before moving on.

The grading in 14_testing is mutation testing done by hand: a test suite is
as good as the bugs it catches. [Stryker](https://stryker-mutator.io) does
it automatically for JavaScript projects.

## Libraries

All are dev dependencies. Each is under its own licence, listed here.

| Package                                                           | Version | Used in                                                             | Licence           |
| ----------------------------------------------------------------- | ------- | ------------------------------------------------------------------- | ----------------- |
| [typescript](https://github.com/microsoft/TypeScript)             | 7.1.2   | every exercise (type checking); its API in 27_idioms and 29_tooling | Apache-2.0        |
| [@types/node](https://github.com/DefinitelyTyped/DefinitelyTyped) | 26.6.12 | every exercise; counted in 27_idioms/11                             | MIT               |
| [hono](https://github.com/honojs/hono)                            | 5.0.2   | 18_http_server, 23_ecosystem, 25_library_design, 26_web_app         | MIT               |
| [arktype](https://github.com/arktypeio/arktype)                   | 3.0.6   | 21_validation_arktype, 23_ecosystem                                 | MIT               |
| [zod](https://github.com/colinhacks/zod)                          | 4.6.7   | 22_validation_zod                                                   | MIT               |
| [fast-check](https://github.com/dubzzz/fast-check)                | 4.11.0  | 23_ecosystem, 28_instinct                                           | MIT               |
| [@biomejs/biome](https://github.com/biomejs/biome)                | 2.6.11  | formatting and linting the repo; 29_tooling/03                      | MIT OR Apache-2.0 |
| [lefthook](https://github.com/evilmartians/lefthook)              | 2.3.2   | git hooks                                                           | MIT               |

The tools listed in `exercises/23_ecosystem/README.md` are mentioned, not
used.

## Further reading

- [type-challenges](https://github.com/type-challenges/type-challenges), for
  the type system this repo leaves out
- [typescript-exercises](https://github.com/typescript-exercises/typescript-exercises)
- [Total TypeScript's free tutorials](https://www.totaltypescript.com)
- [The Node.js learn section](https://nodejs.org/en/learn)
