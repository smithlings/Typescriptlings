Hints for this exercise, from far to near. Take one at a time.

## The order depends on what was opened before

Open the sidebar twice and it shows different events. Open the
timeline after the sidebar and it is upside down. Nothing refetched.

## Every view shares one array

The feed keeps one promise, so every view awaits the same array. Look
for a line that changes that array instead of reading it.

## Reverse a copy

Make latest() build a new array in the order it needs and leave the
cached one as the API sent it.
