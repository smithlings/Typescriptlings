Hints for this exercise, from far to near. Take one at a time.

## Which users lose their choice?

The defaults and the junk case pass. Look at the values in the failing
test: what do 0, false and "" have in common?

## The check lets them through

isSaved accepts those values, so the shape is not the problem. Follow them
into the object resolvePrefs builds.

## Missing is not the same as falsy

Each field falls back to its default with an operator that fires on any
falsy value. A field the user never set is undefined; pick the fallback
that only fires for that.
