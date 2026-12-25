Hints for this exercise, from far to near. Take one at a time.

## First without leaving

Ignore the signals and make the test with a hundred phones pass. A promise can be awaited by
as many as you like. Where does the second caller find the promise of the first, and who takes it
away again, after a map and after an error?

## One leaves

Two things can end the waiting of a caller: the drawing, or its own signal. `Promise.race` takes
two promises. The drawing itself must not hear of this caller at all, so it gets the signal of
a new AbortController, which belongs to the drawing.

## All leave

Count for each drawing who still waits. The one who brings the count to zero stops the drawing
and takes it out of the Map at once, because it may take a while until the drawing has ended.

## The old one ends late

Between the stop and its end, a new drawing for the same area can begin. Before you delete an
entry, look whether it is still the one that you mean.
