Hints for this exercise, from far to near. Take one at a time.

## Count the calls at each moment

Wrap fn in mock.fn and check fn.mock.callCount() after each tick. The
interesting moments are just before waitMs and exactly at it.

## A burst is several calls close together

Call the debounced function three times, ticking 100 ms between calls.
Then tick to just before waitMs after the last call, and to exactly it.
The count should be 0, then 1.

## Look at the arguments too

Pass different arguments on each call of the burst and check what fn
received: fn.mock.calls[0].arguments should be the last call's.
