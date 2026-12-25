Hints for this exercise, from far to near. Take one at a time.

## Ask the type

Hover over `rows` in `perDay` and in `takings`. What is the name of the second field in the first
one, and what is the type of `cent` in the second? Then think about what the database
really sends.

## Who knows the names of the columns?

`Visit` does. A caller who passes names in a list can be checked against it, with
`keyof` as in 11_generics/03_keyof. A text has to be taken apart first, and SQL has more forms
than any such type knows.

## The rows

You know which names the caller gave. `Pick` makes the matching type from `Visit`. The database
driver cannot know it, so this is the one place for an `as`.

## A query that is no list of columns

`count(*)` is no field of a visit. Such a query is written once, so it can say
itself what a row looks like. `all()` gives rows whose values can be several things:
`Number(...)` and `String(...)` turn them into what `DayTotal` needs.
