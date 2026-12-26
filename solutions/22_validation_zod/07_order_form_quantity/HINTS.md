Hints for this exercise, from far to near. Take one at a time.

## At which moment is it too late?

Look at the list of values that were accepted. Each of them became a good
number, and then the checks for 1 and 500 ran. What was wrong with the value
could only be seen before that.

## Two kinds of good values

A quantity arrives as a number, or as text made of digits. Describe each kind on
its own, with a check that fits it. `z.union([...])` accepts a value that fits
one of several schemas.

## The order of the steps

For text: check the letters first, with `.regex(...)`, and only then turn it into
a number. The checks for 1 and 500 are the same for both kinds, so they can come
last, once, after a `.pipe`.
