Hints for this exercise, from far to near. Take one at a time.

## Only the last ticket survives

Ada has tickets 1 and 3, but her group holds only 3. Look at what the loop
does when a group already exists.

## Get or create the bucket

Each set replaces the group with a one-element array. A hand-written
grouping needs to read the existing array first.

## One call does it

Map.groupBy takes the items and a function that returns each item's key,
and returns a Map of arrays in order of first appearance.
