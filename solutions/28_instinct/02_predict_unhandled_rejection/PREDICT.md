# Predict before you run

Read dashboard.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## fetchInvoices rejects at once while fetchUser takes a while. What happens in a plain `node app.ts` process?

Node prints the error of the invoices and ends the process with exit code 1.
That happens at once, before the user request has finished. A catch around
loadDashboard does not help, because its promise has not rejected yet.

## The function does await invoices later. Why does that not count?

It comes too late. The function is still waiting at `await user`, so nothing
is attached to the invoices promise when it rejects. Node does not wait to
see whether that changes. As soon as the microtask queue is empty, it treats
the rejection as unhandled.

The repair is the one from 12_promises/02. There it made a page faster. Here nothing is slow, and it
is needed for another reason: `Promise.all` listens to both promises from the first moment.

## Ready? Write yes below once your answers are final.

yes
