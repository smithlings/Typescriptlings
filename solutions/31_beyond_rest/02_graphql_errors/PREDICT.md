# Predict before you run

Read the header, server.ts and book_page.ts, then write your answer under each question
and save. The runner does not run the tests until every question has an answer. It
keeps your first answers, so you can compare them with what the tests show.

## The service for the reviews is down. Which status does the answer have, and what is in `data`?

200. `data` is `{ book: { title: "Moby Dick", cents: 1250, reviews: null } }`, and `errors` has one
     entry with the path `["book", "reviews"]`. `reviews` has no `!` in the schema, so its null can
     stay, and the rest of the book arrives. A server that follows the newest draft of the rules for
     GraphQL over HTTP sends 294 here, and `res.ok` is true for that as well.

## The service for the prices is down instead. What is in `data` now?

`{ book: null }`, although the title and the reviews were there. `cents` has a `!`, so null is
not allowed, and the failure climbs to `book`, which may be null. If `book` had a `!` too, `data`
itself would be null. So each `!` in a schema is a decision: how much of the answer is worthless
without this field? A price that other services deliver is a bad place for one.

## What does a visitor see in both cases with the code as it is?

A lie, twice. With the reviews down, the page says that nobody has reviewed the book. With the
prices down, `book` is null, so the page says that there is no such book, and a search engine
takes it off its list. Nothing is in the log, because nothing threw.

## Ready? Write yes below once your answers are final.

yes
