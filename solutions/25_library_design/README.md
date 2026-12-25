# Library design: code other people import

An application has one set of callers, and you can change all of them in
one commit. A library has callers you never see, compiled against a version
you have already forgotten. Every exported name, parameter type, return
type and error class is a promise to them. The version number says what a
release does to them: from 2.3.1, the next major version is 3.0.0 and may
break their code, the next minor is 2.4.0 and only adds something, and the
next patch is 2.3.2 and only repairs. The exercises drill these rules:

1. Export as little as possible. The `exports` map in package.json lists
   the paths callers may import; the entry module lists the names. Both are
   the contract. `export *` from an internal module, and a `"./*"` pattern
   in the map, promise everything you will ever add there. (01)
2. Accept wide types, return narrow ones. Take `Iterable<T>` or
   `readonly T[]` when you only read; return the precise type, never
   `Record<string, unknown>` or `any`. (02)
3. Settings go in an options object, with defaults owned by the library
   and applied once. `{ ...defaults, ...options }` lets an explicit
   `undefined` through; resolve each setting with `??`. (03, 11)
4. Prefer a union parameter to overloads when every input gives the same
   kind of result. Use overloads when the return type follows the argument
   type. (04)
5. Put a runnable `@example` in the doc comment, and run it in a test, so
   the example callers copy cannot go stale. (05)
6. Errors are API. Export an error class for each failure callers handle
   differently, with the fields they need, and keep the lower-level error
   as `cause`. Let the rest pass through unchanged. (06, 12)
7. Do not break callers. New parameters are optional, renamed options keep
   the old name as `@deprecated` until the next major. A test file of old
   calls, plus `@ts-expect-error` lines for calls that must stay errors, is
   a type test that catches a break before a caller does. (07)
8. Version type changes by direction: inputs may widen, outputs may narrow,
   in a minor release. Adding a member to a returned union or a required
   field to an input type is major. (08)
9. What you return is not the caller's to change. Return `readonly` types,
   and frozen values or copies, so one caller cannot change what the next
   one sees. (09)

| Settings style                          | When                                                                                         | Example                             |
| --------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------- |
| Positional parameters                   | One or two values every caller gives                                                         | `formatAmount(cents, "EUR")`        |
| Options object, defaults in the library | Several settings, most callers want the defaults, more will be added                         | `createSender({ url, retries: 0 })` |
| Config class                            | The settings have rules that tie fields together, and code passes the validated value around | `new SenderConfig(options)`         |

## Judging exercises

11 and 12 end with a choice. Once your tests pass, the runner shows two
versions of the module, A and B, that pass the same tests, and asks which
one you would rather change for a coming change described in CHOOSE.md.
Write your answer first; then the runner shows the change made to both,
how many lines each needed, and the reasoning. Sometimes the simpler design
copes better (11: a plain options object against a config class), and
sometimes the structured one does (12: a plain `Error` with a cause against
an error class with its own failure kinds). Neither answer is scored.
Notice which change you expected.

## Predict, review and recall

Exercises 03, 14 and 15 have a `PREDICT.md`: write your answers under its
questions before the runner will test them. Exercise 13 is a review: you
comment on a pull request in `change.diff`. Exercise 14 is a puzzle: one
sentence says what must hold, and the design is yours. Exercise 15 grows in
stages: the next tests appear once the first ones pass. Exercise 16 has no
code to fix: its `FIRST.md` describes a symptom, and you choose which check to
run. The last two exercises, `17_recall_request_defaults` and
`18_recall_signal_client`, each bring back an idea from an earlier chapter
without saying which; their `PREDICT.md` asks you to name it first.

## Read it in real code

Hono, already in this repo's devDependencies, is a library built this way.
Read `node_modules/hono/package.json`: the `exports` map lists every public
path, and nothing else can be imported. `HTTPException` in
`node_modules/hono/dist/http-exception.d.ts` is an exported error
class with the fields a caller needs (`status`, `getResponse()`) and a
`cause`. `new Hono(options)` takes an options object whose fields all have
defaults.

## Sources

- [TypeScript Handbook: Do's and Don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html):
  "use union types" instead of overloads that differ in one argument.
- [Node.js: package entry points and `exports`](https://nodejs.org/api/packages.html#package-entry-points).
- [Semantic Versioning for TypeScript Types](https://www.semver-ts.org/):
  which type changes are breaking, and why.
- [Semantic Versioning 2.0.0](https://semver.org/).
- [TSDoc](https://tsdoc.org/) and its
  [`@example`](https://tsdoc.org/pages/tags/example/) tag.
- [MDN: `Error.prototype.cause`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause).
- Dan Vanderkam, _Effective TypeScript_, "Be liberal in what you accept and
  strict in what you produce".
- [API Extractor](https://api-extractor.com/) and
  [Are the Types Wrong?](https://arethetypeswrong.github.io/), tools that
  report a library's public surface and changes to it.
- The model for this chapter: golings' chapter on library design.
