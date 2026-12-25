Hints for this exercise, from far to near. Take one at a time.

## One import at a time

Run `node report.ts` in the exercise's folder, and `node jobs/nightly/total.ts`
after it. Node stops at the first import it cannot resolve and prints an
error code and the path it tried. The three codes or paths differ.

## Compare the path with the disk

One path names a file that lacks something, one names a folder, and one was
never a path on this disk at all but an alias from another project's
compiler settings.

## The two in report.ts

Write out the file you mean, down to its extension. The compiler suggests
".js", which is right for code that is compiled first; this repo runs the
.ts files as they are.

## The one in total.ts

A long relative path loads today and breaks when total.ts moves. Give
package.json an "imports" entry whose key starts with # and covers lib/, and
use that key in the import.
