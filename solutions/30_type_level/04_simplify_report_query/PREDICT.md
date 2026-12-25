# Predict before you run

Read report.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which type does the clever version give to `count(*) AS visits`, to the typo `cent`, and to a query that starts with a small `select`?

The first becomes a field with the name `count(*) AS visits`, of type `never`. The database calls it
`visits`, so the report reads a field that is not there. The typo gives a field `cent` of
type `never`, and `never` fits everywhere, so `sum + row.cent` compiles. For the small `select`
the whole row is `never`. The type never says "I do not understand this". It says something wrong.

## How many forms of SQL would the type have to know before you trusted it?

At least `AS`, functions, joins, `*`, names in quotes, line breaks and small letters, and then somebody
writes a subquery. It would become a second SQL parser, without tests, in a language without a
debugger.

## What does the list of columns cost, compared with SQL as text? And when is a type for SQL worth it?

It can do only one thing: some columns of one table. Everything else is a query written out, with a
row type of its own. For this report that is two short functions.

With one single query we would not even write `select`, just the query and an interface. With a hundred
queries we would take a tool that asks the real database and writes the types into a file. It
knows the columns, and it says so when a query is wrong. A type that only looks at the text
knows neither.

What a colleague reads after a typo is now "Type '"cent"' is not assignable to type 'keyof Visit'. Did you
mean '"cents"'?" Before, she saw nothing until Tuesday.

## Ready? Write yes below once your answers are final.

yes
