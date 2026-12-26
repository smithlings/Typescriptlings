Hints for this exercise, from far to near. Take one at a time.

## Small ids load, large ones do not

Ids like 17 and 18 come back fine. Ids like 1290381234567890123 make the
read throw before any row reaches toMessage. Saving them works.

## What type is the id column read as?

By default node:sqlite turns an INTEGER into a JavaScript number. Past
2^53 a number cannot hold every integer, so it throws rather than round.

## Ask the statements for exact integers

A prepared statement has a method `setReadBigInts`, which makes it return
INTEGER columns as bigint. Turn that on for both reads; toMessage already
makes a string of the id.
