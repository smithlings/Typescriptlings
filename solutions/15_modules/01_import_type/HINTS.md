Hints for this exercise, from far to near. Take one at a time.

## Two imports, two questions

For each import in invoice.ts, ask which of its names exist when the program
runs. Then ask what the whole statement does when none of them do.

## What Node sees

Node removes each name marked with type. If the marks are inside the braces,
the braces end up empty, but the statement itself is still there, and
feed.ts is loaded and run.

## Mark the name or the statement

currency.ts gives you one type and one function, so mark only the type. From
feed.ts you need nothing at runtime, so the statement as a whole has to be
a type import; then nothing of it is left.
