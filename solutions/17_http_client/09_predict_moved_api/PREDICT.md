# Predict before you run

Read wholesaler.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## `placeOrder` runs as shipped, and the old address answers 301. Which request arrives at the new one: which method, which body?

A GET without a body. After 301 and 302, fetch turns a POST into a GET, as browsers
have done since the nineties; after 303 it does so because the standard says it.
Only 307 and 308 keep the method and the body. So the roses are not in the request
any more.

## Which of the two secrets arrive there with it, the `authorization` header, the `x-api-key` header, both or none?

Only `x-api-key`. fetch removes `authorization` when the new address is another
origin, because it knows what that header is for. It cannot know that
`x-api-key` is a secret too, so your key is handed to whoever the old address
points to.

## Does `placeOrder` resolve or reject, and why?

It resolves. The new address takes the GET for a question about open orders and
answers 200 with an empty list. `res.ok` is true, and it is honest: that GET
worked. `res.ok` says how the last request went, not whether it was yours.

## Ready? Write yes below once your answers are final.

yes
