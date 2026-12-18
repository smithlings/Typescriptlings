# Predict before you run

Read dashboard.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## fetchInvoices rejects at once while fetchUser takes a while. What happens in a plain `node app.ts` process?

Node reports an unhandled rejection and the process exits with an error,
before the user request even finishes.

## The function does await invoices later. Why does that not count?

The function is paused at `await user`. Nothing is attached to the invoices
promise yet, and Node decides "unhandled" once the microtask queue drains.

## Ready? Write yes below once your answers are final.

yes
