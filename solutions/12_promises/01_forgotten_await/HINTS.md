Hints for this exercise, from far to near. Take one at a time.

## Read the compiler error

The error says the condition will always be true. Look at what isBanned
returns: not a boolean.

## A Promise is an object

The if tests the promise itself, and every object is truthy, so every
user looks banned. The boolean only exists once the promise has settled.

## Wait for the answer

canPost is already async. Wait for the promise inside the condition, so
the if tests the boolean it resolves to.
