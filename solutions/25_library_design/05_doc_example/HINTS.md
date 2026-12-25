Hints for this exercise, from far to near. Take one at a time.

## Copy it yourself

Pretend you found this example in your editor and paste it into a file. It
uses a name it never defines, and a comment states a result. Is the comment
still true?

## A comment cannot fail

"// 90" is a claim nobody checks. Turn the claim into an assertion about what
the function returns today. The doc comment and the function's own test tell
you the unit.

## What should an example show?

The last three tests each break the function in one way and expect your
example to notice. Choose an input that would come out wrong if only its
first unit counted, and show what a caller gets for a text that makes no
sense.

## Asserting an error

assert.throws takes a function that makes the call, and optionally the class
of the error. The doc comment names that class.
