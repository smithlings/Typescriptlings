Hints for this exercise, from far to near. Take one at a time.

## What did the server say?

Print the parsed answer for the test in which the reviews are down, and for the one in which the
price is down. All that you need is in there, and `bookPage` uses only half of it.

## Two kinds of null

`reviews` may be null for two reasons, and so may `book`. The value alone does not tell you
which one it is. A null that comes from a failure has an entry in `errors`.

## How far a failure climbs

`reviews` has no `!` in server.ts, so its null stays where it is, and the entry has the path
`["book", "reviews"]`. `cents` has a `!`, so its failure makes the whole `book` null, and the path
still ends in `cents`.

## Put together

Look at `book` first. If it is null and `errors` is not empty, throw an error with the messages
in it. If it is null and there are no errors, there is no such book. If the book is there, look
for an entry whose path starts with `book` and `reviews`.
