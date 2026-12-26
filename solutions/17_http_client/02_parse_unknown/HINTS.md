Hints for this exercise, from far to near. Take one at a time.

## What did the cast promise?

forecast says it returns a Forecast. Find the line that makes that claim
about the body, and ask who checked it.

## Write the check from the outside in

Read the body as unknown and write a function that returns
`value is Forecast`. Start with what the value is at all. typeof null is
"object", so an object check alone lets null through, and the next step then
crashes.

## Then the fields

`"city" in value` tells the compiler that the key is there; typeof then
checks what it holds. A list has a check of its own, Array.isArray.

## Then what is in the list

Array.isArray says nothing about the elements. Give a day its own check and
ask it about every element.
