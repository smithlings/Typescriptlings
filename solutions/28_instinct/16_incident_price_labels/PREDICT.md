# Predict before you run

Read the ticket in push.ts and the code, then write your answer under each
question and save. The runner does not run the tests until every question
has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## What do you think is wrong, and which earlier chapters does it come from?

There are two faults, and each hides the other. The push stops listening at
the first shop that fails, so the report names one shop and leaves out those
that had not answered yet (see 12_promises/03_all_settled). And the request
never gets the signal, so the end of the evening does not stop it (see
13_async_control/01_abort_signal). The connection to a silent shop then
stays open until fetch gives up by itself, after about five minutes in Node.

## Where in the code?

The first is in push.ts: one Promise.all with one catch around it. The
second is in controller.ts: sendPrices takes `request` out of its options
and leaves `signal` there, so the request goes out without it.

## If you repaired only what you are most sure of, what would the next push do?

With only the report repaired, the push would wait for the silent shops, and
the report would come only when fetch gives up on them, minutes after the
evening is over. With only the signal repaired, the connections would close
at the end of the evening, but the report would still name one shop at most.

## Ready? Write yes below once your answers are final.

yes
