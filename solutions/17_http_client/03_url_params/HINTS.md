Hints for this exercise, from far to near. Take one at a time.

## Compare what was sent with what arrived

The test prints what the server received for "rock & roll" and "c#".
Those characters mean something in a URL.

## A template literal does no encoding

&, =, # and spaces go into the URL as they are, so the server reads them
as separators and fragments.

## Let URL build it

Make a URL object for /search on base and put q and page in its
searchParams, which encode each value. Use that URL for fetch and in the
error message.
