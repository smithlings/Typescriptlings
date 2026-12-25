# Predict before you run

Read mailer.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

A method that is passed on as a plain function and loses its `this`.

## Where in the code?

`recipients.map(mailer.send)` in sendAll. map calls send without the mailer
in front of it, so `this` is undefined, and reading `this.#transport` throws
a TypeError for every recipient.

## Ready? Write yes below once your answers are final.

yes
