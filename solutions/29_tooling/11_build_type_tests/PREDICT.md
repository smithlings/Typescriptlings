# Predict before you run

Read recipes.ts and mutants/01.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## An app has the line `const r: Recipe | undefined = findRecipe("Soup")`. What does the compiler say about it with recipes.ts, and what with mutants/01.ts?

Nothing, both times. `any` can be assigned to every type and every type to it, so a line that
is meant to compile cannot find it. That is why a file with nothing but good uses is
green for a month.

## Which line would tell the two apart?

One that must not compile. `findRecipe("Soup").minutes` is an error with the right type,
because there may be no such recipe, and with `any` it is fine. With `@ts-expect-error` above it, the
right version is silent, and `any` gives "Unused '@ts-expect-error' directive".

## You write `@ts-expect-error` and below it `findRecpie(7)`. Is that a good test?

No. The compiler does complain, but about the misspelled name. The comment is satisfied by any
error, so this line stays green whatever `findRecipe` takes. Write the
line without the comment first, read the message, and put the comment there when it
is the one you wanted.

## Would you do this for the types of an app that nobody imports?

Mostly not. In an app the code that uses a type is right there, and it breaks when the
type does. In a library that code is somewhere else, so the tests have to play the
part of the callers. A few lines per function are enough, about the promises that people
rely on.

## Ready? Write yes below once your answers are final.

yes
