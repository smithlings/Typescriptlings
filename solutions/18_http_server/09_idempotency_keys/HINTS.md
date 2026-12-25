Hints for this exercise, from far to near. Take one at a time.

## Stage 1: two complaints

One customer was told that an order for 50 euros was done, and one got the card of somebody else. For each, say
what two requests would have to look like to cause it: which key, which customer, which order.
A key says "this is the same request as before". The server can check that
only if it kept more than the answer. And the key was made up by a client:
it is unique among that client's own keys at best.

## Stage 2: paid twice

An answer is remembered when the charge is done. A charge takes a second, and
clients are impatient. What does the second request find in the Map during
that second? Something has to be there before the first await.

## Stage 2: what a failure leaves behind

A Map can hold a promise as well as a finished answer, and everybody who finds
it can wait for it. If it rejects, all later tries find the same rejection,
unless somebody takes it out. Let only the request that started the charge do that, once: if each one that
waited takes out what it finds, it may be the next charge, which is already running.

In a database, a row with a UNIQUE key and a status column plays this part. And a real payment provider may
not answer in time, so that nobody knows whether the money was taken. Then your server is the client: pass the
key on to the provider, and a second try is safe there too.
