# HTTP servers, and choosing a framework

The first exercise uses `node:http` directly, so you see what every
framework does for you: pick a status, set headers, serialise the body, and
answer 404 for paths nobody handles. The rest use
[Hono](https://hono.dev), which builds on the web-standard `Request` and
`Response`. A handler takes a `Request` and returns a `Response`, so a test
calls `app.request("/path")` and needs no socket, and the same app runs on
Node, Deno, Bun and edge runtimes.

The layering from 10_errors applies here as well. Handlers translate between
HTTP and your services, the services hold the rules, and one error handler
(`app.onError`) turns errors into status codes and logs the unexpected
ones.

## Why not Express to start

Express is the framework most tutorials still teach, and most Node services
written before 2020 use it. It is not the best place to start a new one:

- It sends `X-Powered-By: Express` on every response until you call
  `app.disable("x-powered-by")`.
- It sets no security headers. You add them with `helmet`.
- It validates nothing. Validation is up to you, at every route.
- Under `@types/express`, `req.body` is `any`, so an unchecked body
  type-checks anywhere you pass it.
- An error handler is recognised by having exactly four parameters,
  `(err, req, res, next)`. Drop the unused `next` and it silently becomes
  ordinary middleware.
- Express 4 did not pass a rejected promise from an async handler to the
  error handler: the request hung, or the process logged an unhandled
  rejection. Express 5 does forward it, but Express 5.0.0 (September 2024)
  arrived ten years after 4.0.0 (April 2014), and many apps and guides are still on 4.
- Much of its middleware ecosystem was written before `async`/`await` and
  TypeScript, and is callback-based and loosely typed.
- Handlers are written against Node's `req` and `res` objects rather than
  the web-standard `Request` and `Response`, so they do not move to other
  runtimes and need a running server, or a library such as `supertest`, to
  test.

None of this makes Express unusable. It means the safe setup is yours to
build and remember, which is the wrong default for someone learning.

## If you inherit an Express app

- Upgrade to Express 5, so rejected async handlers reach the error handler.
- Add `helmet()` before the routes.
- `app.disable("x-powered-by")`.
- Keep body parsing limited. `express.json()` defaults to 100kb; look for
  copied setups that raise it to `"50mb"` for every route.
- Validate the body, query and params at every route, with a schema
  (chapters 21 and 22).
- Register one error middleware, last, with all four parameters. It maps
  your error classes to status codes and logs the rest once.
- Add rate limiting to anything that logs people in or sends email.
- Set `trust proxy` to match your real proxy setup. Leaving it off behind a
  load balancer makes `req.ip` the balancer's address, and setting it to
  `true` without a proxy lets any client choose its own `req.ip` through
  `X-Forwarded-For`.

## Alternatives

- [Hono](https://hono.dev): small, web-standard `Request`/`Response`, typed
  routes and validators, runs on every major runtime. Used in this chapter.
- [Fastify](https://fastify.dev): Node-only, schema-based validation and
  serialisation built in, structured logging with pino, an encapsulated
  plugin system.
