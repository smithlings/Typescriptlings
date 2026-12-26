Hints for this exercise, from far to near. Take one at a time.

## Look at the order after a save

Print order.lines before and after one call to saveOrder. Something the
caller never added is in it now.

## Who owns that array?

The local name in saveOrder and the field on the caller's order point at
the same array. A push through either one shows up in both.

## Build the stored lines, do not edit the given ones

Make the list of lines to store a new array that starts with the order's
lines and ends with shipping when it applies. The rest of the function can
stay as it is.
