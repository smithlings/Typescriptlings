Hints for this exercise, from far to near. Take one at a time.

## Two ways to say nothing

Compare the query of the web page with that of the app, for somebody who only typed a town.
Print the result of both.

## When does a default step in?

A default in a pattern or in a list of parameters asks one question: is the value
undefined? A field that was left out gives undefined when you read it. What does a
field give that holds null?

## Ask for both

You know an operator that treats null and undefined alike and leaves 0 alone. It works on
a value, so take the fields out first, without a default. Then let the type say null as
well, and the compiler shows where it still matters.
