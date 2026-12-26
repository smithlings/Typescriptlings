# Predict before you run

Read client.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What is `resolveOptions({ baseUrl, timeoutMs: undefined }).timeoutMs`?

It is undefined. The spread copies every key that `options` has, also one
whose value is undefined. `timeoutMs` is such a key, and it comes after the
defaults, so it overwrites the 5000.

## Does the type checker catch it? Why or why not?

No. `timeoutMs?: number` allows a missing key, and without the compiler
option `exactOptionalPropertyTypes` it also allows an undefined that is
written out. For the result of the spread, TypeScript only thinks of the
missing key, so it gives the type number. Here that is wrong.

## Ready? Write yes below once your answers are final.

yes
