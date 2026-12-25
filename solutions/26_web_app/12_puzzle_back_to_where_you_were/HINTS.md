Hints for this exercise, from far to near. Take one at a time.

## Start with the harmless half

Forget the other websites until the first four tests pass. Follow one member
through the requests: which handler is the last one that knows what she asked
for, and which one needs it? What does each request in between carry?

## Two readers

An address is read twice: by your check, and later by the browser. Look at one
of the addresses in the failure and ask how the two came to different answers.
Adding a rule for that address repairs one line of the list.

## Something that reads addresses as a browser does

You have used it to build and to read addresses in 17_http_client and earlier. It
can also take an address and the page it stands on, and tell you where the two
lead together. Then the question is no longer about the start of a text. It is
`URL.parse(address, page)`. It gives null for a text that is no address, and otherwise
an object with `protocol`, `host` and `href`, the whole address.

## Only one line left

If the last ones are `/courses/..//evil.example` and `/.//evil.example`: print
what you checked and what you send. They are not the same text, and the
browser only sees the second.
