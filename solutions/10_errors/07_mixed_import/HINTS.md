Hints for this exercise, from far to near. Take one at a time.

## Two failures, two tests

One test feeds bad rows and expects a report; the other makes the read
throw and expects an error. Fix them one at a time, starting with
whichever you understand first.

## Bad rows are values

parseRow already returns ok or an error for each row. The loop throws on
the first error instead of recording it, so one bad line loses every good
one after it. 05_result_or_throw had the same choice.

## An unreadable file is not an empty file

The catch around read logs and carries on with "", which reports success.
Let it fail instead, with a message naming the path and the read error
kept as the cause, as in 02_cause.
