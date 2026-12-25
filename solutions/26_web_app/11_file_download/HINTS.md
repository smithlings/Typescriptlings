Hints for this exercise, from far to near. Take one at a time.

## What the check allows

Write down what a name may consist of according to `NAME`. Dots and slashes
are allowed, so "../" is. A list of allowed characters does not say where a
path ends up.

## Ask about the result

Do not look for dangerous pieces in the name. Somebody will find one that you
did not think of, and "well... what is x.txt" is harmless. Work out the path
first, then ask whether it is in the folder. A neighbour whose name starts
like the folder's is not in it.

## The pattern

`[...]*` followed by an optional separator, and all that repeated: "aaaa" fits
as one piece, as four, and in every way in between. When the text turns out
not to match, all of them are tried. Which part of the job does this pattern
still have, once you check the result?

## The tools

All of them but the last are in node:path. `resolve` gives the full path of the
folder, `join` works out each ".." in a name, and `sep` is the separator between
two folders. `startsWith` compares the beginning of a text. Think of the
neighbour when you choose what the path has to start with.

In a real server, a symbolic link in the folder can also lead out of it. If users can create
files there, compare what `fs.realpath` returns. When static files are all you
need, use `serveStatic` of your framework instead of code like this.
