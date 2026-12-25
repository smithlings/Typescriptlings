Hints for this exercise, from far to near. Take one at a time.

## Two places for one rule

Compare the 60 in api.ts with the 30 in routes.ts. Correcting the number helps until the next
change. Which parts of the document does the list of routes know already?

## One entry at a time

Write a function that takes one route and gives back what stands under `post` in the typed
document. A schema can go into the document as it is, because `c.json` prints it. A route without a
body gets a smaller entry.

## Put the entries together

Go through `routes` with an empty `paths` at the start. Two routes can have the same path, as the
two for /signups do, so the second one has to join the first and not replace it: start from what
`paths` has for this path, if anything, and add the method. Build the document inside `cafeApi`,
where the list is known.
