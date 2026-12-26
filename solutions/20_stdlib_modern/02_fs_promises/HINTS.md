Hints for this exercise, from far to near. Take one at a time.

## Start with the folder

The first save fails because the year folder is missing. One option of mkdir
creates missing parents and accepts a folder that is already there. With
that in place the other tests get to run.

## Who can see the file, and when?

writeFile works on the name everyone reads. Between its first and its last
row that name holds half a report. The rows have to go somewhere else until
the last one has arrived.

## Another name first

Write all the rows to a second name in the same folder, then rename it to
the real one. When writing fails, delete the second file and throw the error
again. `rm` from node:fs/promises deletes a file, and its option `force`
accepts that there is none.

## Two saves at once

If both use the same second name, they write into one file, and the first to
finish renames it away from the other. Put something in the name that no
other save has, such as a random id.
