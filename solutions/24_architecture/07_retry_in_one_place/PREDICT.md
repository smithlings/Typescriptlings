# Predict before you run

Read http.ts, gateway.ts, job.ts and retry.ts, then write your answer under
each question and save. The runner does not run the tests until every
question has an answer. It keeps your first answers, so you can compare them
with what the tests show.

## As shipped, how many requests does captureAll make for one payment while the payments API answers 503 to every request?

It makes 27 requests. The job tries 3 times, each time the gateway tries 3
times, and each of those goes through a client that sends 3 requests: 3 x 3
x 3.

## Which one of the three layers may repeat its work without doing harm, and what would go wrong if one of the others did?

The gateway, around `capture`: collecting a payment twice is the same as
collecting it once. The client does not know what it sends, so it would also
repeat charges, and each of those takes money again. The job would repeat
the mail together with the capture, and the customer could get several
receipts. The danger comes from what a loop repeats, and not from the file
it is in: a retry in the job around `capture` alone is fine too.

## Ready? Write yes below once your answers are final.

yes
