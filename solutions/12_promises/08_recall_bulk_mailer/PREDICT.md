# Predict before you run

Read mailer.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

this binding (04_functions/04_this_binding). A method passed as a bare
callback loses its object.

## Where in the code?

recipients.map(mailer.send) in sendAll. send runs with this undefined, so
this.#transport throws for every recipient.

## Ready? Write yes below once your answers are final.

yes
