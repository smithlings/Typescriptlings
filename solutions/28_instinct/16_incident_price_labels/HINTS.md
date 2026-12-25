Hints for this exercise, from far to near. Take one at a time.

## Take the ticket apart

It lists two symptoms: shops missing from the report, and connections that
stay. Do not assume one cause. For each symptom, find the line where the
program learns something about a shop, and ask what happens to the others.

## Who still waits when the report is there?

`Promise.all` settles at the first rejection. The other requests run on, and
nobody hears how they end. So where does a failure have to be caught, for each
shop to be counted?

## Follow the signal

It arrives in `pushPrices` and is handed on. Go down to the line that does the
waiting and look whether it is still there. A request that is not told to stop
goes on until the shop answers or `fetch` gives up, which takes Node about five
minutes.

## Repair both before you ship

With only the report repaired, `pushPrices` waits for every shop, also for the
one that does not answer. The report then comes long after the evening is over.
