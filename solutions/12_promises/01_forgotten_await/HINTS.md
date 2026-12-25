Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

The error says the condition will always be true. Look at what isBanned
returns: not a boolean. The if tests the promise itself, and every object is
truthy, so every user looks banned.

## The one the compiler does not see

The second function has the same fault. filter keeps an element when its
callback returns something truthy, and accepts anything as the answer.

## An async callback does not help

filter does not wait. An async callback gives it a promise again. Go through
the ids in a loop, wait for each answer, and collect the banned ones.

## The third

isKnownSpammer makes no decision. Its caller gets the promise and waits.
