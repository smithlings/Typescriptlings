Hints for this exercise, from far to near. Take one at a time.

## What does /me trust?

Read /me: it believes whatever name the cookie holds. Who wrote that name?
The test that forges "session=linus" shows the problem.

## Keep the user on the server

The cookie should hold something that means nothing on its own: a fresh
random ID per login (`crypto.randomUUID()`). Keep a map from ID to name
inside createApp, look the ID up in /me, and delete it in /logout.

## Signed, with all four attributes

hono/cookie has a signed pair of the cookie functions you already use:
`setSignedCookie(c, name, value, secret, options)` and
`getSignedCookie(c, secret, name)`. Both return a promise. Reading gives
undefined for a cookie that is missing or has no signature, and false when the
signature does not fit. Pass the four attributes in the options object:
`httpOnly`, `secure`, `sameSite` and `path`.
