Hints for this exercise, from far to near. Take one at a time.

## Two opposite mistakes

longest promises to work for every T and then reads .length. within asks for
exactly what it needs, and returns no more than that: a song goes in, and
something with a length comes out.

## Promise only what the body uses

Both bodies read .length and nothing else. The tests pass strings, arrays
and songs, so the type has to stay a parameter, but it can be limited to
types that have that one property.

## Limit T, keep T

Add a constraint to T saying it has a numeric length. Keep returning T, so
the caller gets their own type back. within needs the same treatment.
