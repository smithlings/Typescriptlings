Hints for this exercise, from far to near. Take one at a time.

## Where did the 33.33 come from?

Look at the four callers and ask for each one who made sure that the number is right. Only
one of them does. The others wrote something else in the same place. Why did they have to?

## What does the type know about a number that was worked out?

`pieces / schools` is a `number`, and that is all the compiler ever learns. No comparison
turns it into one of 500 numbers. So each caller had two choices: a check that does not
help the compiler, or a word that switches it off.

## What is the least you need?

The rule is "a whole number from 1 to 5,000". A program can check that in one line,
wherever the number comes from. Count the functions that write a line into an order.
If there is only one, you know where the check goes, and the callers can pass their numbers on as
they are.
