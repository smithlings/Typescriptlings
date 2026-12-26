Hints for this exercise, from far to near. Take one at a time.

## Read the signature the receiver got

The failing test prints the x-signature header exactly as it arrived.
Compare it with the shape the header comment describes.

## Where does that text come from?

Follow the header back to the function that makes the hex string, and
look at what that function returns.

## Wait for the value

The header needs the string the function resolves with, not the object it
returns straight away. The surrounding function is already async.
