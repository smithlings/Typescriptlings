# The ecosystem

The exercises here use four libraries: fast-check for property tests, Hono for
HTTP, arktype from chapter 21, and TypeBox for schemas that other programs can
read. The list at the end is the rest of what you will meet in a TypeScript web
codebase today, one line each, so that the names mean something when you see
them. It is reading, not exercises.

## Schemas that leave the program

Exercises 04 to 06 and 10 are about these words:

- **JSON Schema** is a JSON format that says what a JSON value has to look
  like: `{ "type": "integer", "minimum": 5 }`. Validators for it exist in
  nearly every language.
- **OpenAPI** is a JSON format that describes a whole HTTP API: paths, methods,
  bodies and answers. Since version 3.1 the bodies and answers in it are JSON
  Schema. Tools make documentation pages, clients and test requests from it.
- **Schema first**: people write the description before the code, and the code
  is generated from it or checks with it. It fits when several teams or
  languages have to agree first.
- **Code first**: the description comes out of the code. It fits when one team
  owns the server and others only read what it can do.

TypeBox stands between the two. You write the schema first, and the type, the
check and the document follow from it. But you write it in TypeScript, so a
team that works in another language gets the result and does not write it with
you.

Exercise 05 shows code first: the document comes out of the routes. Exercise 06
starts from the document, as schema first does.

You do not always need OpenAPI. One team that owns both ends in TypeScript can
share the types. For a few routes that hardly change, typing the document is
enough, and a generator is one more thing to maintain. When the rules change
often, a document typed next to the code is a second copy that somebody will
forget, and both ways above avoid it. Neither makes the document complete:
exercise 10 is about what is missing.

Which validator? arktype and zod if the schema stays in a TypeScript program:
they have better error messages, and Hono, tRPC and form libraries take them
directly. TypeBox if the schema itself is
what you need, as plain data. The table in chapter 22 compares them.

## HTTP servers

- [Hono](https://github.com/honojs/hono): routes written against the web
  standard `Request` and `Response`, so the same app runs on Node, Bun, Deno
  and edge platforms, and tests call `app.request()` without opening a port.
- [Fastify](https://github.com/fastify/fastify): a Node server with JSON
  schema validation of requests and responses, a plugin system with
  encapsulation, and logging built in.
- [tRPC](https://github.com/trpc/trpc): calls server functions from a
  TypeScript client with the types shared, and no schema file or code
  generation, for when you own both ends.

Chapter 18 says why these come before Express.

## Validation

- [arktype](https://github.com/arktypeio/arktype): chapter 21.
- [zod](https://github.com/colinhacks/zod): chapter 22.
- [valibot](https://github.com/open-circle/valibot): the same job with one
  function per check, so a bundler can drop the checks you do not use.
- [TypeBox](https://github.com/sinclairzx81/typebox): builds JSON Schema, with
  the type and a check. Exercises 04 and 05. The package is `typebox`; older
  code imports `@sinclair/typebox`, whose API differs.
- [openapi-typescript](https://github.com/openapi-ts/openapi-typescript): writes
  TypeScript types from an OpenAPI document, the finished form of exercise 06.
- [Standard Schema](https://github.com/standard-schema/standard-schema): the
  shared interface that arktype, zod and valibot implement, which is why Hono, tRPC and form
  libraries can take any of them.

## Databases

- [Drizzle](https://github.com/drizzle-team/drizzle-orm): tables declared in
  TypeScript, queries that read like SQL, and migrations generated from the
  table declarations.
- [Prisma](https://github.com/prisma/prisma): a schema file of its own, a
  generated client, and migrations from that schema.

## Testing

- `node:test`: the runner this repo uses, built into Node. Chapter 14.
- [Vitest](https://github.com/vitest-dev/vitest): a test runner with Jest's
  API, run through Vite's transform pipeline; the usual choice in a Vite
  front end.
- [fast-check](https://github.com/dubzzz/fast-check): property-based testing.
  Exercises 01, 02 and 07.
- [msw](https://github.com/mswjs/msw): intercepts `fetch` at the network
  level in tests, so the code under test makes real-looking requests to a
  fake API.

## Tooling

- [Vite](https://github.com/vitejs/vite): dev server and bundler for front
  ends.
- [Biome](https://github.com/biomejs/biome): formatter and linter in one
  binary, with no dependency on the TypeScript compiler. This repo uses it.
- [ESLint](https://github.com/eslint/eslint) with
  [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint):
  the long-standing linter, whose type-aware rules call the TypeScript
  compiler's API. TypeScript 7.0 shipped no such API and 7.1 ships a new one,
  so check that your typescript-eslint version supports the TypeScript you
  use before you upgrade.
- [pnpm](https://github.com/pnpm/pnpm): a package manager that installs each
  version once on disk and refuses imports of packages you did not declare.

## Async helpers

- [p-limit](https://github.com/sindresorhus/p-limit): runs at most N promises
  at once. Chapter 13 builds the same thing by hand.

## Predict, review, triage and recall

Exercises 01, 04 and 08 have a `PREDICT.md`: write your answers under its
questions before the runner will test them. Exercises 06 and 11 grow in stages:
the next tests appear once the first ones pass. Exercise 08 starts from a
ticket: read what people collected in `evidence.md`, find the cause, then
repair it. Exercise 09 is a review: you comment on a pull request in
`change.diff`. Exercise 10 has a `TRIAGE.md` with short pieces of code: say of
each whether it is fine, broken, or depends on something you cannot see. The
last two exercises, `12_recall_status_page` and `13_recall_search_reindex`,
each bring back an idea from an earlier chapter without saying which; their
`PREDICT.md` asks you to name it first.
