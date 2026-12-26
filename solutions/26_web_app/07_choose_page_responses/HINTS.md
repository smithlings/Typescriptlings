Hints for this exercise, from far to near. Take one at a time.

## Follow the branch for a missing note

The body is right: the test shows the "There is no note" page arrived.
Compare the status the test got with the one it wants.

## What c.html sends by default

`c.html(body)` builds a 200 response. It does not read the page to guess
that it is an error page.

## Say it in the status too

The helper takes the status as its second argument.
