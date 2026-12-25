# Predict before you run

Read members.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Make a table with three rows: not sent, null, a text. What is in the JSON text, what does `body.phone` give after `JSON.parse`, and what should be in the database afterwards?

Not sent: the name is not in the text, `body.phone` is undefined, and the old value stays.
null: `"phone":null`, `body.phone` is null, and the column becomes NULL. A text: itself, all
the way. So the three can be told apart right after `JSON.parse`, and the
work is to keep it that way until the row is written.

## In which places of the shipped code do two of the three become the same?

In every `??`. `phone ?? null` turns "not sent" into null, so whoever changes a name
loses the phone number. The other direction is just as easy: in `coalesce(?, name)` a null
means "keep", and so does `phone ?? old.phone`. That was the first repair, and
nobody could clear anything. `if (body.phone)` mixes up null and the empty text as well.
In 04_functions/07 one `??` was right for both, because there null and missing meant the same.

## What is your first plan? Try it on `{}` and on `{ "phone": "0160 999", "name": null }`.

A plan that builds `SET phone = ?` from the fields that were sent has nothing to set for
`{}`, and `UPDATE members SET WHERE id = 7` is a syntax error. A plan that writes
one field after the other has stored the phone number before it finds out that the name
cannot be null. Check everything first, then write once.

## What happens to a field whose name you do not know?

If it is dropped in silence, the app that sends `abuot` gets a 200 and the user wonders. If its
name goes into the SQL, a stranger can write `role`. A schema that lists the three fields and
refuses all others settles both, and the names in the SQL come from your own code.

## Ready? Write yes below once your answers are final.

yes
