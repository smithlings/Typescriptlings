# Predict before you run

Read log.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Where can a password or a token hide in the things that this shop logs? Name five places.

In a field at the top, in a field of a field, in a list, behind a key of a Map, in the address
of a page (`?token=...`), in the message of an error, in the cause of that error. And in a key
itself, when a Map collects pages by their address.

So there are two kinds of places. In one a name stands next to the secret, and the whole value
can go. In the other the secret is a part of a text, and only that part should go.

## What does your first idea do with an `Error`, and what with an order whose customer knows all their orders?

My first idea was `JSON.stringify` with a replacer that hides by name. An `Error` turns into
`{}`, because its message and its cause do not show up when the fields are listed. The very
thing the support team needs is gone. The order that leads back to itself makes `JSON.stringify`
throw, inside the code that should report a problem.

A dead end after that: remember every object that was seen, and skip it the second time. Then
the same address for delivery and bill is shown once. What I have to know is whether the object
lies inside itself, not whether I have met it.

## What is worse here, hiding too much or hiding too little? And which secret will no version of `forLog` find?

Too little. A field too many that says `***` costs a question to a colleague. A password in a
log is copied to every place where logs go, and people use it for their mail too. So a name that
only contains "token" is hidden without a second look.

`forLog` does not find a token in an address that lies inside another one. In `/login?next=/reset?token=abc`
the name is `next`, all the rest is its value, and `abc` goes into the log. The task leaves this out, but shops
have such pages. With `%3D` for the `=` it is the same. And nobody finds a password that a customer types into the field for the name, or one in a sentence.
The safest secret is one that never gets near the log: say what may be logged for each kind of
event, or keep a secret in a small class of its own whose text is `***`.

## Ready? Write yes below once your answers are final.

yes
