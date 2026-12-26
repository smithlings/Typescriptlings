# Predict before you run

Read API.md and concerts.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The office answers with status 200 and `{"error": {"code": "RATE_LIMITED", ...}}`. What does the shipped `fetchConcerts` return, and where does the page notice?

It returns `undefined`. The body has no `concerts`, and the `as` told the compiler that it has. Nothing
complains here. The page crashes later, at `concerts.map`, with "Cannot read properties of undefined
(reading 'map')". That was the Friday in the header, and the message says nothing about the
ticket office.

## Name everything that can go wrong between the call and the list of concerts. For each: who can do something about it, the visitor, the ticket office, or you?

No connection, an answer that breaks off, "ask again in a minute": the visitor can try again later. A
page that does not exist: the visitor can choose another one. A contract that has ended, or a field
that has a new name: the office and you have to talk, and the message has to say about what. All of
this happens while your program is right, so it comes back as a value, with a code for each reaction.
A page number of 1.5 or an address that is none is different. That is a mistake in your own code,
and it is thrown, so that nobody shows it to a visitor as bad luck.

## A colleague writes `{ data?: Concert[]; error?: Problem; next?: number }` for the envelope. What can the compiler no longer tell a caller?

That `data` is there when there is no error. The three fields know nothing about each other, so after
`if (!result.error)` the type of `data` still has `undefined` in it, and every caller writes a `!` or a
second check. An envelope with both, or with none of the two, fits the type as well. With a union
of two complete envelopes, one look at `error` settles the other two fields.

## Ready? Write yes below once your answers are final.

yes
