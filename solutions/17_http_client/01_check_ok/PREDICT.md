# Predict before you run

Read get_json.ts and get_json.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The server answers 500 with the body {"error":"boom"}. Does the shipped getJSON resolve or reject, and with what?

It resolves with { error: "boom" }. fetch rejects only when no response
arrives. A 500 is a response like any other: fetch resolves with it, and
res.json() parses the error page as if it were the product.

## And when nothing is listening on the port at all?

It rejects, with a TypeError "fetch failed" whose cause is the
ECONNREFUSED error. No response arrived, which is the case fetch treats
as a failure. DNS failures and aborts reject the same way.

## Ready? Write yes below once your answers are final.

yes
