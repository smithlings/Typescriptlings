# The ecosystem

The exercises here use three libraries: fast-check for property tests, Hono
for HTTP, and arktype from chapter 21. The list below is the rest of what
you will meet in a TypeScript web codebase today, one line each, so that the
names mean something when you see them. It is reading, not exercises.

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
- [Standard Schema](https://github.com/standard-schema/standard-schema): the
  shared interface all three implement, which is why Hono, tRPC and form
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
  Exercises 01, 02 and 04.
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
  compiler's API. TypeScript 7 does not ship that API, so projects that use
  those rules stay on TypeScript 6 for now.
- [pnpm](https://github.com/pnpm/pnpm): a package manager that installs each
  version once on disk and refuses imports of packages you did not declare.

## Async helpers

- [p-limit](https://github.com/sindresorhus/p-limit): runs at most N promises
  at once. Chapter 13 builds the same thing by hand.

## Predict and recall

Exercise 01 has a `PREDICT.md`: write your answers under its questions
before the runner will test it. The last exercise, `05_recall_status_page`,
brings back an idea from an earlier chapter without saying which; its
`PREDICT.md` asks you to name it first.
