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
| 27_beyond_rest                                  | 31_beyond_rest                                                                                                    |
| 28_latest_stdlib                                | 32_latest                                                                                                         |
| 29_on_your_own                                  | 33_on_your_own                                                                                                    |
| none                                            | 24_architecture and 30_type_level                                                                                 |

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
  for the spec year of each feature in 32_latest
- For 31_beyond_rest: the [GraphQL specification](https://spec.graphql.org/) and the draft of
  [GraphQL over HTTP](https://github.com/graphql/graphql-over-http), the
  [proto3 guide](https://protobuf.dev/programming-guides/proto3/), the gRPC pages on
  [deadlines](https://grpc.io/docs/guides/deadlines/) and
  [browsers](https://github.com/grpc/grpc-web), and MDN on
  [server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- For `guides/how-your-code-runs.md`, the READMEs of 12_promises and 13_async_control, and
  13_async_control/14_staged_flood_map, all read on 24 December 2026: Node.js on
  [the event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick),
  [not blocking it](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop),
  [worker threads](https://nodejs.org/docs/latest-v26.x/api/worker_threads.html),
  [timers](https://nodejs.org/docs/latest-v26.x/api/timers.html) and
  [`UV_THREADPOOL_SIZE`](https://nodejs.org/docs/latest-v26.x/api/cli.html#uv_threadpool_sizesize); libuv on its
  [design](https://docs.libuv.org/en/v1.x/design.html) and [thread pool](https://docs.libuv.org/en/v1.x/threadpool.html);
  ECMAScript on [jobs](https://tc39.es/ecma262/#sec-jobs), [agents](https://tc39.es/ecma262/#sec-agents), the
  [memory model](https://tc39.es/ecma262/#sec-memory-model) and
  [what may be collected](https://tc39.es/ecma262/#sec-weakref-processing-model); the HTML standard on
  [event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops),
  [structured data](https://html.spec.whatwg.org/multipage/structured-data.html) and
  [timers](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html); MDN on the
  [execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model),
  [memory management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management) and
  [transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects); and Bun on
  [Node.js compatibility](https://bun.com/docs/runtime/nodejs-compat) and [workers](https://bun.com/docs/runtime/workers)
- For 24_architecture/16_same_code_in_the_page, read on the same day: MDN on
  [`btoa`](https://developer.mozilla.org/en-US/docs/Web/API/Window/btoa#unicode_strings) and
  [`Uint8Array.toBase64`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64)
- For idempotency keys in 17_http_client/14 and 18_http_server/09: the IETF draft on
  [the Idempotency-Key header](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/),
  and [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) on methods and `Retry-After`
- For 23_ecosystem/04 to 06: [JSON Schema](https://json-schema.org/draft/2020-12) and
  [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html)
- For the other exercises in 19_databases: SQLite on [locks](https://www.sqlite.org/lockingv3.html),
  [WAL mode](https://www.sqlite.org/wal.html), [the query planner](https://www.sqlite.org/queryplanner.html)
  and [query plans](https://www.sqlite.org/eqp.html)
- For 29_tooling/14 and 15: Pro Git on [staging a part of a file](https://git-scm.com/book/en/v2/Git-Tools-Interactive-Staging)
  and on [merging and taking a commit back](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging)
- For 33_on_your_own: systemd on [services](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
  and [their environment](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html), Docker on
  [the Dockerfile](https://docs.docker.com/reference/dockerfile/) and
  [docker stop](https://docs.docker.com/reference/cli/docker/container/stop/), and the
  [advice of the Node image](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
- For the migrations in 19_databases: SQLite on [ALTER TABLE](https://www.sqlite.org/lang_altertable.html)
  and [transactions](https://www.sqlite.org/lang_transaction.html), MySQL on
  [statements that commit](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html), the PostgreSQL wiki on
  [transactional DDL](https://wiki.postgresql.org/wiki/Transactional_DDL_in_PostgreSQL:_A_Competitive_Analysis), and
  Danilo Sato, [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html), 2014, for the
  order of the steps in 17_rename_without_a_break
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
  [Post/Redirect/Get](https://en.wikipedia.org/wiki/Post/Redirect/Get); for 16_uploaded_photo the OWASP
  [File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) cheat sheet and
  the [PNG specification](https://www.w3.org/TR/png-3/) for its first eight bytes.
- 28_instinct and 29_tooling: the [git bisect](https://git-scm.com/docs/git-bisect)
  manual, the Node.js [CPU profiling](https://nodejs.org/api/cli.html#--cpu-prof)
  and [test coverage](https://nodejs.org/api/test.html#collecting-code-coverage)
  docs, the TypeScript wiki's
  [Performance](https://github.com/microsoft/TypeScript/wiki/Performance) page,
  the [Biome linter rules](https://biomejs.dev/linter/), and
  [fast-check](https://fast-check.dev/) on shrinking, with its
  [guide from version 4 to 5](https://fast-check.dev/docs/migration-guide/from-4.x-to-5.x/).
- The extra pack postgres: the PostgreSQL documentation on
  [transaction isolation](https://www.postgresql.org/docs/17/transaction-iso.html),
  [explicit locking](https://www.postgresql.org/docs/17/explicit-locking.html),
  [ALTER TABLE](https://www.postgresql.org/docs/17/sql-altertable.html),
  [partial indexes](https://www.postgresql.org/docs/17/indexes-partial.html) and
  [using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html), and the
  [node-postgres documentation](https://node-postgres.com).
- The extra pack tracing: the OpenTelemetry
  [specification of the tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/api.md),
  its conventions on
  [recording errors](https://github.com/open-telemetry/semantic-conventions/blob/v1.46.0/docs/general/recording-errors.md),
  its page on [sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/), and
  [W3C Trace Context](https://www.w3.org/TR/trace-context/).
- The extra pack deploy: the Kubernetes pages on
  [probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/) and the
  [life of a pod](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/), the Docker pages on the
  [Dockerfile](https://docs.docker.com/reference/dockerfile/),
  [docker stop](https://docs.docker.com/reference/cli/docker/container/stop/) and
  [secrets](https://docs.docker.com/compose/how-tos/use-secrets/), and the
  [best practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md) of the image of Node.

## How the exercises are built

Three choices in how the exercises work come from these papers: many headers
give an example before the problem, nearly every chapter has a mixed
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

| Package                                                                                        | Version | Used in                                                                | Licence                     |
| ---------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------- | --------------------------- |
| [typescript](https://github.com/microsoft/TypeScript)                                          | 7.1.2   | every exercise (type checking); its API in 27_idioms and 29_tooling    | Apache-2.0                  |
| [@types/node](https://github.com/DefinitelyTyped/DefinitelyTyped)                              | 26.6.12 | every exercise                                                         | MIT                         |
| [hono](https://github.com/honojs/hono)                                                         | 5.0.5   | 18_http_server, 19_databases, 23_ecosystem, 26_web_app, 31_beyond_rest | MIT                         |
| [arktype](https://github.com/arktypeio/arktype)                                                | 3.0.11  | 21_validation_arktype, 23_ecosystem                                    | MIT                         |
| [zod](https://github.com/colinhacks/zod)                                                       | 4.6.7   | 22_validation_zod, 31_beyond_rest                                      | MIT                         |
| [typebox](https://github.com/sinclairzx81/typebox)                                             | 1.4.12  | 23_ecosystem                                                           | MIT                         |
| [fast-check](https://github.com/dubzzz/fast-check)                                             | 5.0.1   | 23_ecosystem, 28_instinct                                              | MIT                         |
| [@biomejs/biome](https://github.com/biomejs/biome)                                             | 2.6.12  | formatting and linting the repo; 29_tooling/03                         | MIT OR Apache-2.0           |
| [lefthook](https://github.com/evilmartians/lefthook)                                           | 2.3.3   | git hooks                                                              | MIT                         |
| [graphql](https://github.com/graphql/graphql-js)                                               | 17.1.0  | 31_beyond_rest                                                         | MIT                         |
| [@connectrpc/connect](https://github.com/connectrpc/connect-es) and `@connectrpc/connect-node` | 2.4.2   | 31_beyond_rest                                                         | Apache-2.0                  |
| [@bufbuild/protobuf](https://github.com/bufbuild/protobuf-es)                                  | 2.17.0  | 31_beyond_rest                                                         | Apache-2.0 and BSD-3-Clause |
| [pg](https://github.com/brianc/node-postgres) and `@types/pg`                                  | 8.23.1  | the extra pack postgres, in its own package.json                       | MIT                         |
| [@opentelemetry/api](https://github.com/open-telemetry/opentelemetry-js)                       | 1.10.0  | the extra pack tracing, in its own package.json                        | Apache-2.0                  |
| `@opentelemetry/sdk-trace`, `core` and `context-async-hooks`, from the same repo               | 3.2.0   | the extra pack tracing                                                 | Apache-2.0                  |

The tools listed in `exercises/23_ecosystem/README.md` are mentioned, not
used.

## Further reading

- [type-challenges](https://github.com/type-challenges/type-challenges), for
  the type system this repo leaves out
- [typescript-exercises](https://github.com/typescript-exercises/typescript-exercises)
- [Total TypeScript's free tutorials](https://www.totaltypescript.com)
- [The Node.js learn section](https://nodejs.org/en/learn)
