# Predict before you run

Read patch.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## When the user cleared the nickname, what string does patchBody return?

It returns "{}". The field is set to undefined, and JSON.stringify leaves
out every field whose value is undefined. The server gets a body that
mentions no nickname, so it changes nothing. null is different: it is
written into the text.

## Ready? Write yes below once your answers are final.

yes
