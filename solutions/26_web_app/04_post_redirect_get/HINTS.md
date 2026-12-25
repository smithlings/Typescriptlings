Hints for this exercise, from far to near. Take one at a time.

## Reload each page in your head

Send each form, look at the page that comes back, and press reload. Which
handlers run a second time, and what do they change? The 422 branch is right.

## What the browser remembers

The browser keeps the last request it made for the page it shows. If that
was the POST, a reload repeats it. If the POST answered with a redirect,
the browser followed it with a GET, and a reload repeats the GET.

## The response that says "go and GET this"

Hono's context has a method for a redirect. It takes the location and a
status; pick the one that always turns the next request into a GET.
