Hints for this exercise, from far to near. Take one at a time.

## Find the answer to a good POST

The 422 branch is right. Look at what the handler sends after it saved the
entry.

## What the browser remembers

The browser keeps the last request it made for the page it shows. If that
was the POST, a reload repeats it. If the POST answered with a redirect,
the browser followed it with a GET, and a reload repeats the GET.

## The response that says "go and GET this"

Hono's context has a method for a redirect. It takes the location and a
status; pick the one that always turns the next request into a GET.
