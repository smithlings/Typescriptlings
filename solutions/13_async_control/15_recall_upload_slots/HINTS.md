Hints for this exercise, from far to near. Take one at a time.

## Count the free slots

The failure message says how many slots are free after two failed
uploads. Follow one failing upload through withSlot and see which lines
it runs.

## Where a rejection leaves the function

When work() rejects, the await throws, and withSlot stops at that line.
Everything after it is skipped for a failed upload.

## Every way out

The slot has to go back whether the work resolved or rejected, without
swallowing the error. You have seen the block for this before.
