Hints for this exercise, from far to near. Take one at a time.

## Ask before you change anything

The failing test names the query and the step that reads too much. Which columns does that
query look for, and which column is the index on `visits` sorted by?

## The phone book

A phone book is sorted by surname. How much of it do you read to find everybody with the first
name Ada? The index on `visits` has the same trouble with the notes of one hive.

## One index for both parts

The query wants one hive, and of that hive the latest day. Put the column that is compared
with `=` first, and the one that is sorted after it. Then the latest visit is the last entry
of that hive in the index.
