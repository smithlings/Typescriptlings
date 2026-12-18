Hints for this exercise, from far to near. Take one at a time.

## What did the 404 resolve with?

The test got the server's error body back as if it were the product.
Ask what fetch considers a failure.

## A response is a response

fetch resolves for every status the server sends. The response object
says whether the status is a success; nothing checks it unless you do.

## Check before you parse

Before reading the body, throw an Error when the response is not a
success, with the method, the URL and the status in the message, in the
form the 500 test expects.
