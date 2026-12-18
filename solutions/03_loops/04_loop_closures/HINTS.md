Hints for this exercise, from far to near. Take one at a time.

## Call the handlers later

They run after the loop has finished. What is i then, and how many i
variables are there?

## var gives one i for the whole function

Every callback closes over the same i, which ends at names.length. Steps
print 4 and names[3] is undefined.

## One binding per turn

Declare the loop variable with let; a for loop then makes a fresh one for
each iteration.
