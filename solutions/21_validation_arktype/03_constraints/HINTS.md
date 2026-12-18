Hints for this exercise, from far to near. Take one at a time.

## Each failing field is too loose

Run the tests: username, age and website each accept a value they should
refuse. The definitions say "string", "number" and "string.url".

## Ranges go around the keyword

A length or value range is written as `min <= keyword <= max`, and a
whole number is a sub-keyword of number.

## A URL is not a link

"string.url" accepts any scheme, javascript: and mailto: included. The
url keyword has a sub-keyword that allows only http and https.
