Hints for this exercise, from far to near. Take one at a time.

## Look at what the code checks

It asks whether a field exists. That leaves bank and voucher in one
branch, and the voucher has no iban.

## Branch on the tag

Every member has a method field with its own literal value. Checking it
narrows p to exactly one member.

## One case per method

A switch on p.method with a case for card, bank and voucher gives each case
its own fields. Add the voucher sentence.
