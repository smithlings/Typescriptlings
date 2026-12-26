Hints for this exercise, from far to near. Take one at a time.

## Read the promise, then break it

The doc comment on slugify makes several promises in one example. List
them, and for each one ask what wrong output a careless version would give.

## One test per promise

Capitals, a run of separators, separators at the ends, and accented
letters are four separate rules. A test that checks "hello" checks none of
them.

## Pick inputs that tell right from wrong

Each input needs a feature the rule acts on: a capital letter, ", " in the
middle, a "!" at the end, an accented letter. Work out the expected slug by hand and
compare with assert.equal.
