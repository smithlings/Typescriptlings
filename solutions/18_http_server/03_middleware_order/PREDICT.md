# Predict before you run

Read app.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## POST /notes with a body of 1025 bytes: what status does the shipped app answer?

It answers 201. Hono runs handlers and middleware in the order in which they
were registered. The route comes first and returns a response, so nothing
after it runs, and the body limit never sees the request.

## Does the response to a small POST /notes carry an X-Content-Type-Options header?

No. secureHeaders was registered after the route as well, so it does not run
for POST /notes. It does run for requests that the route has not answered: a
404 for another path has the header.

## Ready? Write yes below once your answers are final.

yes
