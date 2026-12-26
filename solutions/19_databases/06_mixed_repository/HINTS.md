Hints for this exercise, from far to near. Take one at a time.

## Two methods, two error paths

Run the tests and note which fail: the duplicate email and the missing user.
Each belongs to one method of the repository.

## Translate only what callers branch on

In create, the driver throws for a duplicate email. Catch it, check its
errcode against the constant in the file, and throw the repository's own
error with the driver error as its cause. Anything else is rethrown as it is.

## A missing row is not an empty row

find passes `{}` to toUser when there is no row, which throws the wrong
error. Check for a missing row before mapping it, and throw the error
callers expect for "no such user".
