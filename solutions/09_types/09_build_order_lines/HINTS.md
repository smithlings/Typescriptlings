Hints for this exercise, from far to near. Take one at a time.

## What does the type say today?

`pieces: number` says that there is a number, and nothing about who looked at it. So the
compiler cannot tell a line from `newLine` from any other object with the same two
fields. That difference has to be part of the type.

## Where have you seen two values that look the same and do not mix?

In 04_branded_types two kinds of id are both text, and one function makes each kind. A
class works too, if a `#` field holds the pieces and a getter shows them. A private
constructor alone is not enough: an object with the same public fields still counts as
one, as in 06_objects_classes/01_structural. And if everybody may write `new`, the check
belongs into the constructor.

## The copy still compiles

`{ ...line, pieces: typedIn }` takes over everything from the old line except the pieces. If
the mark sits on the whole line, the copy has it as well. Which of the two fields
was checked? Put the mark there.

## After the type is right

Now the compiler shows you each place in basket.ts that writes its own line. Send each of
them through `newLine`. It takes any number, so it is also the right place for a sum.
