# Predict before you run

Read app.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## POST /notes with a body of 1025 bytes: what status does the shipped app answer?

201. Hono runs handlers and middleware in the order they were registered.
     The route comes first, returns a response, and that ends the chain, so the
     body limit registered after it never sees the request. app.use is not a
     global setting that applies wherever it is written.

## Does the response to a small POST /notes carry an X-Content-Type-Options header?

No, for the same reason: secureHeaders was registered after the route, so
it never runs for POST /notes. It would only reach routes registered after
it.

## Ready? Write yes below once your answers are final.

yes
