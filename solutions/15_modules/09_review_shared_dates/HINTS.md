Ask for one hint at a time. They say how to read, not what is wrong.

## One program at a time

There are three programs, and each begins with a different file. Take them one by one. Write down
which files Node loads for that program, and in which order.

## What happens before the first call?

A module does something when it is imported, even if nobody calls a function yet. Go through the lines outside of
functions, and ask for each program whether they can work there.

## Moved, or changed?

The description says that the functions moved. Put each one next to its old version. Where they differ, look at
everybody who calls them, also at lines that the diff does not mark.
