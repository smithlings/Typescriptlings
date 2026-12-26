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

A request can arrive twice, because a client that got no answer sends it
again. For work that must not happen twice, `09_idempotency_keys` lets the
client name the request. A real service keeps those keys in its database, in
the same transaction as the work where it can, and deletes them after a day
or so.

A server can also be the one that is called: payment providers and code hosts
report what happened with a POST to your address. In `11_build_payment_webhook`
you write such a receiver from the provider's page.

The log lines of requests that overlap come out mixed. `10_request_context`
puts the id of the request on each line, without passing it through every
function.

`08_first_page_hangs` has no code to fix. Its `FIRST.md` describes a symptom
and some checks with their cost. Say what you expect, choose a check, and
read what it shows, until you can name the cause.

A server also has to stop waiting: for a client that never finishes its request, and for
work that hangs. In `16_server_limits` you give each wait an end, with `node:http` again. In
`17_puzzle_shared_miss` many requests want the same slow result, and some of them leave
before it is there.

`12_choose_year_export` is a judging exercise. After its tests pass, the runner shows two
designs, asks which you would rather change, and then shows the change made to both.

## Other frameworks

- Express is in most tutorials and in many older services. It does not check a body
  for you, and its types do not warn you about that. If you take over a service that
  uses it, move to version 5: in version 4, an error in an async handler does not
  reach the error handler.
- [Fastify](https://fastify.dev) runs on Node only. It checks bodies against a schema
  and writes a log without extra packages.
