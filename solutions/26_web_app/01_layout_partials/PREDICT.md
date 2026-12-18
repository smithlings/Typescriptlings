# Predict before you run

Read pages.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What does a browser show at the top of the home page, where the nav should be?

The nav's own tags as text: `<nav><a href="/">Home</a> ...` printed on the
page. nav returns a plain string, and html`...` escapes plain strings, so
every "<" became "&lt;".

## The quick way to make the nav appear is to wrap nav(user) in raw() inside layout. What would that break?

The user name. nav puts it into a plain template string unescaped, and raw()
passes the whole thing through, so a name like `<img onerror=...>` runs as
script on every page.

## Ready? Write yes below once your answers are final.

yes
