Hints for this exercise, from far to near. Take one at a time.

## What does /me trust?

Read /me: it believes whatever name the cookie holds. Who wrote that name?
The test that forges "session=linus" shows the problem.

## Keep the user on the server

The cookie should hold something that means nothing on its own: a fresh
random ID per login (`crypto.randomUUID()`). Keep a map from ID to name
inside createApp, look the ID up in /me, and delete it in /logout.

## Signed, with all four attributes

hono/cookie has a signed pair of the cookie functions you already use. They
take the secret, and setting returns a promise. Pass the four attributes in
the options object.
