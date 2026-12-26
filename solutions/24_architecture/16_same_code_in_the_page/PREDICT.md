# Predict before you run

Read link.ts, page.ts and server.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## A customer opens the page in a browser. What fails first, and when: while the page loads, or at the click on "Share"?

The import of `node:fs`, while the page loads. A module runs only when everything that it imports is
there, so nothing in page.ts ever runs, and there is no button to click. Chromium's console says that the access to a
script at `node:fs` was blocked, which does not sound like the real reason. `Buffer` and `process` would only fail later, when a
function uses them.

## A colleague adds one line at the start of the page: `globalThis.process ??= { env: {} }`. Suppose the rest works. Which link does a customer share now?

`undefined/basket?b=...`. The line silences the error and not the mistake: the browser has no environment, so there
is nothing to read. An error at the click would have been found on the first day. This link is mailed
to friends first. The address has to come from somebody who knows it, as a parameter.

## Another colleague replaces `Buffer.from(text).toString("base64url")` by `btoa(text)`, which all three places have. What becomes of a customer called Zoë, and of one called "Ben 🎂"?

Zoë gets another link than before, and the old code reads her name wrongly from it, without an error. `btoa` makes one byte of each
character, and `Buffer` writes UTF-8, where ë has two. For Ben it throws, because 🎂 does not fit into a byte. It also uses `+`, `/` and `=`, which mean something
else in an address. So "has the same function" is not enough: turn the text into bytes with
`TextEncoder` first, and the bytes into letters after that.

## Ready? Write yes below once your answers are final.

yes
