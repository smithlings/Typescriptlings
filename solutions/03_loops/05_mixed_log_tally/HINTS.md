Hints for this exercise, from far to near. Take one at a time.

## Which tests fail?

Counting and blank lines already work. One failure is about a place, the
other about what comes after a crash. They have nothing to do with each
other, so take them one at a time.

## The place

indexOf looks for a text and returns where it comes first. A log repeats
itself. lastIndexOf looks from the other end, and there it can find a line
that comes after the crash. The outer loop already knows a better way to get the position
together with the value.

## The crash

break leaves one loop, and this function has two. After FATAL the scan goes
on with the next file.

## Leaving both loops

Exercise 03 gave the outer loop a name and left it from the inside. FATAL
itself still has to be counted first.
