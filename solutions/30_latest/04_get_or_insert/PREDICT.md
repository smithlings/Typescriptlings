# Predict before you run

Read index.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## How many entries does `indexByTag` return for the two posts in the test (p1 tagged node and testing, p2 tagged node)?

None. The map comes back empty: `index.get(tag) ?? []` makes a new array
for a missing tag, the id is pushed into it, and nothing ever stores it.

## Ready? Write yes below once your answers are final.

yes
