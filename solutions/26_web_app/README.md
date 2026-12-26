# A server-rendered web app

Chapter 18 built JSON APIs. This chapter builds the other kind of web app:
HTML pages and forms, rendered on the server with Hono and its `hono/html`
tag. Most of the work is about the browser: it can repeat a POST, send your
cookies with a request that another site has started, and run any script it
finds in a page.

A cookie is a short text with a name. A server gives it to the browser, and
the browser sends it back with each later request to that server. That is
how a website knows you again. A server can also set a cookie for its whole
domain, and then all addresses that end in this domain get it.

If HTML is new to you: a page is text with tags in it. `<p>` begins a
paragraph and `</p>` ends it. A few tags have no end, such as `<br>`, which
begins a new line. A tag can have attributes: `<a href="/about">About</a>` is
a link, and its attribute `href` says where it leads. A `<form>` has fields,
such as `<input name="city" value="Oslo">`, where `value` is the text that
stands in the field at first, and `type="hidden"` makes a field that nobody
sees. The button sends each field as its name and
its value to the address in `action`. With `method="post"` they travel in the
body of a POST. Without it the browser sends a GET, and they stand in the
address, after the `?`.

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
| A file named in the URL            | the path is resolved, then compared with the folder; no pattern that backtracks (11)                    | `serveStatic` of the framework, which refuses such paths                                                                                           |
| A file from a stranger             | counted and looked at while it arrives, shown only when it is complete (16)                             | your storage service with a limit in the signed address, or `bodyLimit` for small files; `file-type` for more formats                              |
| Back to the page after the login   | a puzzle, so the answer is yours (12)                                                                   | the return address of your auth library, with its list of allowed addresses                                                                        |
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

An address begins with its scheme, the part before the colon. `https:` leads
to a page and `mailto:` to a mail. After `javascript:` comes a program, and the
browser runs it when somebody clicks on such a link.

Exercises 07 and 08 are judging exercises: after they pass, the runner
shows two designs that both pass and asks which you would rather change.
Exercise 10 is a review: you comment on a pull request in `change.diff`.
Exercise 12 is a puzzle: one sentence from a customer, and the design is yours.
Exercise 13 grows in stages: the next tests appear once the first ones pass.
Exercise 14 has no code to fix: its `FIRST.md` describes a symptom, and you choose which check to run.
Exercise 15 has a `TRIAGE.md` with nine short pieces of a website: fine, broken, or it depends.
What `16_uploaded_photo` leaves out:

- Its page sends the file alone, as the body of the request. A `<form>` with
  `enctype="multipart/form-data"` puts files and fields into one body. Hono's `parseBody` reads that,
  but takes the whole body into memory, so put `bodyLimit` in front of it (18_http_server/03). For
  large files take a parser that works piece by piece, such as `busboy`.
- The name that comes with a file is text from a stranger. You can show it, but give the file on the
  disk a name of your own. `11_file_download` shows what such a name can do in a path.
- The first bytes do not prove that the rest is harmless. If other people see the photos, let a
  library such as `sharp` read them and write them again.
- Keep the unfinished file in the folder of the photos or below it: `rename` cannot move a file to
  another disk, and `/tmp` is often one.
- A server that is killed leaves its unfinished files behind. Remove old ones when it starts.
- A sender who stops without leaving needs a time limit (18_http_server/16).

Exercises 17 and 18 each bring back an idea from an earlier chapter.

Further reading: the [Hono html helper](https://hono.dev/docs/helpers/html),
[Hono cookie helper](https://hono.dev/docs/helpers/cookie) and
[CSRF middleware](https://hono.dev/docs/middleware/builtin/csrf), the
[OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
and [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html),
Filippo Valsorda, [CSRF](https://words.filippo.io/csrf/), MDN on
[Sec-Fetch-Site](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site),
the OWASP [File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
and [Post/Redirect/Get](https://en.wikipedia.org/wiki/Post/Redirect/Get).
