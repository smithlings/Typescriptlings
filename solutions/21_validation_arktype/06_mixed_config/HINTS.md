Hints for this exercise, from far to near. Take one at a time.

## Which tests fail?

A config without retries is refused, and a databaseUrl of "not a url" is
accepted. Port and malformed JSON already work.

## A missing key versus a zero

retries must be allowed to be missing and come out as 3, while an explicit
0 stays 0. That is a default, not an optional key, and not ?? or ||.

## Two small edits to the definition

Give retries a default of 3 after its range, and replace databaseUrl's
"string" with the URL keyword.
