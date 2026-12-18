Hints for this exercise, from far to near. Take one at a time.

## Look at the failed branch of POST /signup

The success branch is right. Read the line that answers when validation
found errors: what values does it render, and what status does it send?

## Two things are lost

The handler already has the values the user typed, and it throws them away
when it renders. And `c.html(body)` with no second argument means 200.

## Same form, their values, another status

Render the form with the values you parsed, and pass the status for
"understood but not acceptable" as the second argument.
