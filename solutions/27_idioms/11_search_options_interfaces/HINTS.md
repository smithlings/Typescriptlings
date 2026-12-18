Hints for this exercise, from far to near. Take one at a time.

## Where the file is

The declarations are in node_modules/@types/node/fs.d.ts, under this repo.
Only that file counts, not fs/promises.d.ts or the ts5.x/ copies.

## The shape to search for

An interface declaration starts a line with "interface", maybe after
"export", then a name. You want names that end in Options, as a whole word.

## Count lines, not words

grep -c counts matching lines. Make sure your pattern does not also match
mentions such as "extends FooOptions" or a type used in a parameter.
