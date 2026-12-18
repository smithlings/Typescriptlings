Hints for this exercise, from far to near. Take one at a time.

## What the test tries

The test writes balanceCents from outside and lists the account's keys.
Both work today because the balance is an ordinary public field.

## Runtime privacy

A field whose name starts with # cannot be seen or written from outside
the class, even past the compiler. A getter with no setter can be read
but assigning to it throws a TypeError in a module.

## Split storage from access

Store the balance in a # field, update that in deposit and withdraw, and
expose balanceCents as a getter that returns it.
