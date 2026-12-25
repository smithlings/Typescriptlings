Ask for one hint at a time. They ask questions and never give the design.

## What is in the text now?

Print the text for the value of the failing test, and compare it with the value. Is something
there that should not be, or is something missing?

What do you do with a text? With a number? With a thing that holds other things? Answer it for
one level, and let the answer for the next level be the same question again. A function may call
itself.

## A secret inside a text

Where does the secret begin in `/cart?lang=de&token=abc#form`, and which characters can end it? Does your search go on
after the first one it has found?

`text.replaceAll(pattern, fn)` calls `fn` for each match and puts in what it returns. The pattern needs the
flag `g`. `fn` gets the whole match, and then the part that each pair of round brackets in the pattern has caught.

## Things that hold things

Not everything that holds something shows it when you list its fields. Make a list of the kinds
in the tests and find out for each how you get at its contents. An error has some that are easy
to miss.

## Round and round

For an object that you meet again there are two cases: it lies next to its first place, or
inside it. What do you have to carry along on the way down, to tell them apart? When a function
calls itself, it can hand on a second argument.
