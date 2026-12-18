Hints for this exercise, from far to near. Take one at a time.

## Which line does a dispute get?

Parse a dispute and pass it to describe. It gets the line meant for events
the code does not know.

## The type already knows about disputes

z.infer gives PaymentEvent three members, and inside the switch the
compiler knows which one each branch has. The default is where the third
one goes unnoticed.

## Handle it, and make the next one loud

Add a case for disputes. Then make the default unreachable in a way the
compiler checks, so a fourth event type fails to compile here.
