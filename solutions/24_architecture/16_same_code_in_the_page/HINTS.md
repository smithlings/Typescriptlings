Hints for this exercise, from far to near. Take one at a time.

## Make a list

Go through link.ts and write down each name that is neither from the language nor from the file itself. Who brings it
along? There are three that only Node has, each of a different kind: a module, a value from outside, and a tool.

## Who knows it?

The address and the names of the articles are different on the two sides, and link.ts cannot know which side it is on.
24_architecture/02 and 24_architecture/05 have moved such things before: to the place that knows them. `share` and `show` get a `Shop`
already. What would server.ts need, to have one too?

## The tool

The code in the link is UTF-8, written as base64 for addresses. `new TextEncoder().encode(text)` gives the bytes of a
text, and `new TextDecoder().decode(bytes)` turns them back. A `Uint8Array` has `toBase64({ alphabet:
"base64url", omitPadding: true })`, and `Uint8Array.fromBase64(code, { alphabet: "base64url" })` reads it.

Browsers have these two since 2025. For older ones, `btoa` and `atob` do the same job on the bytes. 32_latest/05_base64
teaches them.
