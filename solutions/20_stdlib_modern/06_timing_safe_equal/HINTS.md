Hints for this exercise, from far to near. Take one at a time.

## Which signatures throw?

The correct one and the other body's one are fine. The short, empty and
non-hex ones throw a RangeError instead of returning false.

## What those three have in common

Buffer.from with "hex" stops at the first character that is not hex, so
all three give a buffer shorter than the 32 bytes of the HMAC.
timingSafeEqual throws when the lengths differ.

## Decide on the length first

Return false when the lengths differ, and only compare the contents when
they match. The length of an HMAC is not a secret.
