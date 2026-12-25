Hints for this exercise, from far to near. Take one at a time.

## Start with the four types

Write them down one by one, with only the fields that exist in that state. `Order` is
then "one of the four". The steps hardly change after that.

## A sent order can still be sent

A sent order has every field of a paid one and one more, and TypeScript accepts an object
with more fields. So the fields alone do not keep the states apart. The `state` has
to do it, with one exact text in each type, as in 02_narrowing/04_discriminated_unions.

## A row is not an order yet

The compiler has never seen the database. Look at the state and at each column that
this state needs, and build the object from the values that you have checked. Whatever
is left at the end of the function does not fit.

## Paying twice

After pay() there is a new object, and the old one is still a placed order. No type
notices that somebody uses it again. Somebody has to remember what was paid. Think about
what should be remembered, and when.
