The change adds answers that are not "a page with a status": a redirect
and a cookie.

{b} calls the context directly. A handler that needs something else calls
what Hono already offers: `setCookie`, `c.redirect`. The new handler is a
few lines and nothing else moves.

{a} made each answer a value, and `serve` is the only place that sends it.
That was tidy while every answer was a status and a body. Now the value
needs a redirect variant and a cookies field, and `serve` has to know the
order: cookies before the redirect, no body after it. The next answer that
does not fit, a download or a streamed report, adds another variant. Each
one renames something the context already lets a handler do.

{a} is the better design when the change is about every page at once. Say
each page must now carry the signed-in user and the flash message in the
layout. {a} has one place that sees every response; {b} would need every
handler to remember, and the one that forgets ships a bare page.

Ask whether the next change is one more kind of answer, or something all
answers share.
