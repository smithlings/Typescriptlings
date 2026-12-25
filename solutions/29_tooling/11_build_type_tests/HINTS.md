Hints for this exercise, from far to near. Take one at a time.

## Write a small app

Use the library the way an app would: make a recipe by hand, look one up, scale it, list the
levels. Which of the wrong versions break that code already?

## Then make mistakes

For each version that is left, ask what an app could do with it that it must not do. Write that
line, read what the compiler says with the right recipes.ts, and put the comment above it.

## An extra member is hard to see

With a fourth level, every old value still fits. What breaks is code that wants to be complete:
an object with one entry for each level, or a function with a `switch` and no
`default`. You met both in chapters 02 and 09.

## If next/recipes.ts is refused

Then a line asks for more than an app needs. Look for a comparison of two whole types, or for a
mistake that is no mistake any more in that version.
