Hints for this exercise, from far to near. Take one at a time. The first is about the order of work, the others about one part each.

## Which piece comes first?

`shop` for one recipe already needs everything that connects the parts: arguments, a file, output, an
exit code. Build that thin piece first, with a recipe that has one ingredient. Let one function return
the lines to print, or throw. Only the last lines of the program print them, or write the reason to
stderr and set `process.exitCode`. Then a mistake in the second recipe cannot leave half a list on
stdout.

## Reading a recipe

Go through the lines with their number, because a reason needs it. Cut the text at `/\r?\n/`, so that
both kinds of line end work. First ask whether an ingredient begins with a letter. If it does not, it
has to fit the form of an amount, and what does not fit is an error. Look for the name of a recipe in
the list of files that `readdirSync` returns. Then no name can lead out of the folder.

## What belongs together?

Two ingredients share a line when they have the same name and are measured in the same way. So "g
flour" can be the key of a `Map`, and "onions" and "g onions" are two keys. Turn kg into g and l into
ml when you read the recipe, and the rest of the program knows only two units. What has no amount
goes into a `Set`.

## The last digits

`0.1 * 3` is 0.30000000000000004. Count in hundredths instead, as you did with cents: 0.1 is 10. Add
up without rounding, or the small errors of twelve recipes become a large one. Round once, right
before you print, with `Math.round(hundredths) / 100`, and make a 0 there a 0.01.
