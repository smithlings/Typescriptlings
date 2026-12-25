# Predict before you run

Read pages.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does a browser show at the top of the home page, where the nav should be?

It shows the tags of the nav as text: `<nav><a href="/">Home</a> ...`. nav
returns an ordinary string, and html`...` escapes every ordinary string.
Each "<" is sent as "&lt;", which the browser shows as a "<" and does not
read as a tag.

## The quick way to make the nav appear is to wrap nav(user) in raw() inside layout. What would that break?

It would break the protection of the user name. nav puts the name into its
string without escaping it, and raw() says that the whole string is safe
HTML. A name such as `<img src=x onerror=...>` would then run as a script on
every page.

## Ready? Write yes below once your answers are final.

yes
