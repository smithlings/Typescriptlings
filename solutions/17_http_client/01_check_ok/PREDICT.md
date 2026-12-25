# Predict before you run

Read get_json.ts and get_json.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The server answers 500 with the body {"error":"boom"}. Does the shipped getJSON resolve or reject, and with what?

It resolves with { error: "boom" }. fetch rejects only when it gets no
response, and a 500 is a response like any other. res.json() then reads the
error body as if it were the data that the caller asked for.

## And when no server is running at that address at all?

It rejects with the TypeError "fetch failed", and the `cause` of that error
is the ECONNREFUSED error. No response arrived, and that is what fetch calls
a failure. A host name that does not exist gives the same TypeError with
another cause. An abort rejects as well, but with the reason of the signal.

## Ready? Write yes below once your answers are final.

yes
