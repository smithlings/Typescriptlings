Hints for this exercise, from far to near. Take one at a time.

## What the shipped code reports

Even when nothing fails, the report lists every channel as sent, without
looking at any outcome. When sms fails, broadcast rejects instead of
reporting.

## One rejection takes everything down

Promise.all rejects as soon as one promise rejects, and the other
results are lost. Here each channel's result matters on its own.

## Get every outcome, then sort them

`Promise.allSettled` takes the same list as Promise.all. It waits for all of the promises and
resolves with one outcome per promise, saying whether it was fulfilled or
rejected. Walk the outcomes with the channel names, by index.
