Hints for this exercise, from far to near. Take one at a time.

## Where the hash comes from

JSON.stringify writes every own enumerable field of the User, and the
hash is one.

## Let the class decide

JSON.stringify looks for a method named toJSON on each object and writes
what it returns instead. It is called wherever the user sits
inside the value being serialised.

## An allowlist

Add that method to User and return a new object with only id and email.
