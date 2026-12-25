Hints for this exercise, from far to near. Take one at a time.

## Which small questions come up again and again?

Is this an object? Is this a list (`Array.isArray`)? Is this text? Is this a time? Write one small function for
each question first. `parseTracking` then only puts the answers together.

## What do Number and Date say about nothing?

Try `Number("")`, `new Date(null)` and `new Date("soon")` in a Node console. None
of them throws. Then try `new Date("2026-02-31T10:00:00Z")` and look at the day. So
look at the text before you convert it, and compare the date with the text after: what does `toISOString()` give back?

## How does a small function know the place?

It cannot know it from the value. Give it the place as a second argument, and
build that text where you know it: in the loop over the events, the index is at
hand.
