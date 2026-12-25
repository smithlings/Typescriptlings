Hints for this exercise, from far to near. Take one at a time.

## Two questions, two consequences

"Not alive" ends the process. "Not ready" only sends the skiers somewhere else. Go through the morning: the
weather station is down, and each copy has a report. What should each of the two questions have been
answered with? Which copy was left to go to?

## What the service knows already

Neither answer has to ask anybody. Two things in memory are enough: whether there is a report, and whether `stop()` has
been called. Which of them does /livez need?

## Start and refresh

`refresh` tries once and keeps what it had. `start` does the same until there is something. The pause comes after
a failure, not before the first try, and `stop()` can be called while it lasts.
