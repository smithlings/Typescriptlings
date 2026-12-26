# Predict before you run

Read list_query.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## As shipped, what does parseQuery("?archived=false") return?

It returns { page: 1, limit: 20, archived: true }. z.coerce.boolean() calls
Boolean("false"). Every string that is not empty is true in JavaScript,
whatever it says.

## As shipped, what does parseQuery("?archived=maybe") return?

It returns { page: 1, limit: 20, archived: true }, and not undefined.
"maybe" is a string that is not empty, so Boolean makes it true as well.
Boolean never fails, so there is nothing that zod could refuse.

## Ready? Write yes below once your answers are final.

yes
