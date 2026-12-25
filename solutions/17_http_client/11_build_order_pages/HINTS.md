Hints for this exercise, from far to near. Take one at a time.

## One page first

Write a function that asks for one page and gives back its orders and its cursor. The
first test needs nothing else. 17_http_client/02 shows how to get from `unknown` to a
type, field by field, and API.md says what each field holds.

## When is it over?

Read the four points at the end of API.md again and look at your loop. Which value says that
there are no more pages? What does your code do if that value is missing, because
somebody has renamed the field?

## The address

A cursor can hold `+`, `&` and `=`, and these mean something in an address.
17_http_client/03 has the tool that takes care of it. `since` has to be there on every page.

## The loop

An `async function*` stands still at each `yield` until the caller wants more, so
give out the orders of one page, and ask for the next page after them. To notice a circle,
remember every cursor that you have used, not only the last one. `fetch` takes the
signal and rejects with its reason, but it knows nothing of the orders that you hold
already. 13_async_control/01 shows how a loop of your own looks at a signal.
