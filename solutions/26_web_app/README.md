# A server-rendered web app

Chapter 18 built JSON APIs. This chapter builds the other kind of web app:
HTML pages and forms, rendered on the server with Hono and its `hono/html`
tag. Most of the work is not routing. It is getting the browser-facing
details right, because the browser will repeat a POST, send cookies to
anyone who asks, and run any script it finds in a page.

Every test drives the app in-process with `app.request(...)`: no port, no
network, no browser.

**Nothing in this chapter is for production.** Some of the security here
is written by hand so you can see how it works. In a real app, use the
library in the last column.

| Problem                            | What the exercises do                                                                                   | Use in production                                                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| One layout, many pages             | functions returning html`...`, composed (01)                                                            | `hono/html` or `hono/jsx`, or a template engine with layouts                                                                                       |
| Script in user input (XSS)         | html`...` escapes; `raw()` only on constants (02, 09)                                                   | the same, plus a Content-Security-Policy (`hono/secure-headers`) and DOMPurify if users may write HTML                                             |
| A form with mistakes               | the same form, the user's values, status 422 (03)                                                       | a validator (zod, arktype, `@hono/zod-validator`) feeding the same re-render                                                                       |
| Reload resends the form            | Post/Redirect/Get: `c.redirect(url, 303)` (04)                                                          | the same                                                                                                                                           |
| Who is signed in                   | a random ID in a signed `HttpOnly`, `Secure`, `SameSite=Lax` cookie, the user in a server-side map (05) | a session store (`hono-sessions`, `iron-session`) or an auth library such as Better Auth or Lucia's guides; passwords hashed with argon2 or scrypt |
| Another site posts to yours (CSRF) | a hand-written `Sec-Fetch-Site` and `Origin` check (06)                                                 | `hono/csrf`, and no state changes on GET                                                                                                           |
| Error pages                        | the status says what the page says (07)                                                                 | the same, with `app.notFound` and `app.onError`                                                                                                    |
| Handlers need a store and a clock  | passed in when the app is built (08)                                                                    | the same                                                                                                                                           |

The rules the exercises drill:

1. Escape at output, in the view, and store what the user typed. Only the
   view knows what kind of escaping it needs.
2. Only constants written in the source may go through `raw()`.
3. Answer a successful POST with 303 See Other. Answer a failed one with
   the form again and 422, not a redirect.
4. A cookie value is user input. It names a session; it does not say who
   the user is.
5. GET, HEAD and OPTIONS must not change anything. CSRF protection lets
   them through, and refuses `same-site` as well as `cross-site`.
6. The status is for machines and must agree with the page.

Exercises 07 and 08 are judging exercises: after they pass, the runner
shows two designs that both pass and asks which you would rather change.
Exercise 10 brings back an idea from an earlier chapter.

Further reading: the [Hono html helper](https://hono.dev/docs/helpers/html),
[Hono cookie helper](https://hono.dev/docs/helpers/cookie) and
[CSRF middleware](https://hono.dev/docs/middleware/builtin/csrf), the
[OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
and [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html),
Filippo Valsorda, [CSRF](https://words.filippo.io/csrf/), MDN on
[Sec-Fetch-Site](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site)
and [Post/Redirect/Get](https://en.wikipedia.org/wiki/Post/Redirect/Get).
