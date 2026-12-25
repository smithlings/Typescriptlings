Hints for this exercise, from far to near. Take one at a time.

## Two complaints

One test says `Cannot query field "speaker" on type "Talk"`. The other one asks only for titles
and counts how often the store was asked for a speaker. Which part of festival.ts does each of
them talk about: the list of what can be asked for, or the code that finds the values?

## The schema

The schema has no type for a speaker yet. It needs one with two fields, and `Talk` needs a field
of that type. Look at `River` and `towns` in the header: `towns` is a list, and a talk has one
speaker.

## The resolver

`speaker` is found at the moment when the talk is made, for every talk and every query. Compare
it with `towns` in the header: what stands there is not the towns, but a function that finds
them. Then nothing in `talks` has to wait for a speaker any more.
