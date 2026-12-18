# Predict before you run

Read patch.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## When the user cleared the nickname, what string does patchBody return?

"{}". The field is set to undefined, and JSON.stringify leaves out object
fields whose value is undefined, so the server sees no change at all.

## Ready? Write yes below once your answers are final.

yes
