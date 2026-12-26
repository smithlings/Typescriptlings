Hints for this exercise, from far to near. Take one at a time.

## Read the compile error

It is on the never assignment: a member of OrderStatus reaches default.

## Add the missing case

Add a case for that member above default, returning the label from
the header. The error goes away once every member is handled. Another type
than never on that line makes it go away too, and with it the check.
