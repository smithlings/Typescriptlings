Hints for this exercise, from far to near. Take one at a time.

## Small lists pass, large ones get 429

Three ids index fine. Forty ids come back 502, and the failed list holds
every id but four, even though each of them pushes fine on its own.

## How many pushes are open at once?

Count them in pushAll. Nothing between the list of ids and Promise.all
waits for one push to finish before the next one starts.

## Keep MAX_OPEN pushes going, no more

Start MAX_OPEN loops that each take the next id when their last push is
done, and wait for all the loops. Do not cut the list into batches of
four: one slow push would hold up the other three slots.
