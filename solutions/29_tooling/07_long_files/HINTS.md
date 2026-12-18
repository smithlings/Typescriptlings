Hints for this exercise, from far to near. Take one at a time.

## What does split return?

Split "a\nb\n" on newlines and count the pieces. A file that ends in a
newline, as most do, has an empty piece at the end that is not a line.

## Other line endings

A file saved on Windows ends its lines with "\r\n". Splitting on "\n"
alone still works for the count, but think about what the last piece is.

## All of them, not the first

Returning from inside the loop stops at the first long file. Collect the
problems and return them after the loop. To run it on each commit, call
the script from a pre-commit hook (lefthook, husky, or .git/hooks).
