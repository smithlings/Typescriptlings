Hints for this exercise, from far to near. Take one at a time.

## Which alphabet

Standard base64 uses "+", "/" and "=" padding. The test wants the URL-safe
alphabet ("-" and "_") with no padding.

## Bytes, not strings

`btoa` and `atob` work on strings of characters. Uint8Array now converts
to and from base64 itself, and takes options.

## Close to the fix

`toBase64` and `fromBase64` both take an `alphabet` option, and the URL-safe
one is called "base64url". `toBase64` also takes `omitPadding`.
