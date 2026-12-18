Hints for this exercise, from far to near. Take one at a time.

## Count what is open

urls.map starts every request at once. The test counts five open at a
time with a limit of 2.

## Workers that take the next URL

Start limit async workers. Each one loops: take the next unclaimed index,
fetch that URL, store the body at that index, repeat until none are left.

## Wait for the workers, not the requests

Keep the shared next index outside the workers, fill a results array by
index, and await Promise.all over the workers only. Then return the array.
