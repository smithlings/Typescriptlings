Hints for this exercise, from far to near. Take one at a time.

## Read the request

The handler ignores req. It answers every path, /admin included, the
same way.

## Nothing is automatic

node:http sends what you write. A status, a content-type and a JSON body
each have to be written, and the file already has a helper that does all
three.

## Route by hand

Compare req.method and req.url with GET and /health and answer with the
helper and 200. For anything else, answer 404 with an error naming the
method and path, in the form the test expects.
