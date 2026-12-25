Hints for this exercise, from far to near. Take one at a time.

## Names first, links later

Write a type that turns `"/teams/:team/games/:game"` into `"team" | "game"`, and look at it in
the editor. The function does not have to change for that.

## One slash at a time

The example in the header splits a text at its first space. Split at the first slash, and
ask the same type about both halves. Where there is no slash left, one part is all you
have, and it either starts with a colon or it does not.

## From names to an argument

The type of `values` has one field for each name. The compiler learns the route from the first
argument only if the function has a type parameter for it that extends `string`.

## Values with a slash or a space

`encodeURIComponent` turns a text into one that can stand as a single part of an address.
