Hints for this exercise, from far to near. Take one at a time.

## The type error is the test

The test has a line that must not compile: calling new Email from outside.
Today it compiles, so the ts-expect-error is unused.

## Who may construct

parse is the only place that validates. Anything else that can call the
constructor makes an Email without the check.

## An access modifier on the constructor

TypeScript lets you restrict who may call a constructor, the same way as a
method. Write `private` in front of `constructor`; `#` does not work there. parse,
inside the class, can still call it.
