Hints for this exercise, from far to near. Take one at a time.

## Halve the range

You know one good commit (v1.0) and one bad one (main). Test the commit in
the middle: whichever half holds the change, keep that half. Six tests
cover 40 commits. git can pick the middle commit for you and remember the
answers.

## Let git run the test

git can run a command on each commit it picks and read its exit code: 0
means good, 1 means bad, and 125 means "skip this one, it cannot be
tested". The command has to print nothing interactive and decide on its
own.

## A crash is not a wrong total

One commit forgets a file, so `node invoice.ts` fails there. If your
command reports that as bad, the search ends on that commit. Exit 125 when
node itself fails, and only then check the printed total.

`git bisect start` takes the bad commit and then the good one, and
`git bisect run` takes the command. The README of this chapter has a full
line. In it, `$(a)` is the text that a prints, `a || b` runs b only when a
fails, and `grep -q` exits with 0 when it finds the text and with 1 if not.
