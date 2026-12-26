Hints for this exercise, from far to near. Take one at a time.

## Count the requests

The failing test stops on page 2 of 1000 and reports how many pages were
fetched. Find where allItems decides to fetch the next page.

## Everything happens before the first yield

The loop collects every page into all, and only then yields. A generator
pauses at a yield until the caller asks for more, but this one reaches
its first yield too late for that to help.

## Yield inside the loop

Hand out each page's items in the loop, right after that page arrives,
and drop the array that collects them all. `yield* list` hands out the items of
a list one by one.
