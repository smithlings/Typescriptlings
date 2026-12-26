Hints for this exercise, from far to near. Take one at a time.

## Two separate failures

One test keeps a retries of 0; another expects "not a url" to be refused.
They are different bugs.

## Falsy is not missing (02_narrowing)

retries uses a fallback that fires on 0 as well as on a missing field.
Use the one that fires only for undefined and null.

## A string is not a URL

databaseUrl is only checked to be a string. The URL class has a static
method that says whether a string parses as a URL without throwing:
`URL.canParse(text)`. Say in the error which field is wrong, and leave its value out.
