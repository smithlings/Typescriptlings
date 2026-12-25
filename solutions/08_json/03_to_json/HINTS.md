Hints for this exercise, from far to near. Take one at a time.

## Where the hash comes from

JSON.stringify writes every own enumerable field of the User, and the
hash is one. But if an object has a method `toJSON()`, JSON.stringify writes
what that returns.

## Let the class decide

With `toJSON` in the class, no caller has to remember anything: it is
called wherever the user sits inside the value being serialised.

## An allowlist

Add that method to User and return a new object with only id and email.
