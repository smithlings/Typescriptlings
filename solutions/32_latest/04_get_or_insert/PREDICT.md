# Predict before you run

Read index.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## How many entries does `indexByTag` return for the two posts in the test (p1 tagged node and testing, p2 tagged node)?

It returns an empty map, with no entries. For a tag that is missing,
`index.get(tag) ?? []` makes a new array, and the id of the post goes into
it. Nobody stores that array in the map, so it is lost, and the next post
with the same tag finds nothing either.

## Ready? Write yes below once your answers are final.

yes
