# Predict before you run

Read client.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What is `resolveOptions({ baseUrl, timeoutMs: undefined }).timeoutMs`?

undefined. Object spread copies every own key of `options`, and
`timeoutMs` is an own key whose value is undefined, so it overwrites the
5000 from the defaults.

## Does the type checker catch it? Why or why not?

No. Without `exactOptionalPropertyTypes`, `timeoutMs?: number` allows an
explicit undefined, and TypeScript types the spread result as `number`, as
if an optional key were always either missing or a number.

## Ready? Write yes below once your answers are final.

yes
