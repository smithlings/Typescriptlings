Hints for this exercise, from far to near. Take one at a time.

## The day in June

Walk through the handler with a database that is locked. Which value does `marks` have when
the file is made, and what does it say?

## Two empty lists

"There are no marks" and "I do not know the marks" need different answers. In the shipped
code both are `[]`. Where does the difference get lost?

## Let it through

An error that nobody can repair here belongs to one place that logs it and answers 500.
18_http_server/04 shows it for Hono. After that, the handler needs no `try`.
