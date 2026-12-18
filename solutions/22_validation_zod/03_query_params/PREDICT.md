# Predict before you run

Read list_query.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does parseQuery("?archived=false") return?

{ page: 1, limit: 20, archived: true }. z.coerce.boolean() runs
Boolean("false"), which is true, like every non-empty string.

## As shipped, what does parseQuery("?archived=maybe") return?

{ page: 1, limit: 20, archived: true }, not undefined: "maybe" is a
non-empty string too, so nothing is refused.

## Ready? Write yes below once your answers are final.

yes
