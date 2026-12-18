Hints for this exercise, from far to near. Take one at a time.

## Which code does c.json send?

With one argument, c.json answers 200, even for the error body.

## Two answers to change

A missing book needs a status that says "not found". A created book needs
a status that says "created" and a header saying where it now lives.

## Pass the status, set the header

Give c.json the status as its second argument in both handlers, and set
the location header to the new book's path before returning.
