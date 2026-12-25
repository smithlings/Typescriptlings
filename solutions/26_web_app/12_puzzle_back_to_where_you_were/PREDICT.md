# Predict before you run

Read studio.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Write the order in your own words, as two parts. Which part could you build right now, and which exercise showed you how?

Part one: remember an address over a few requests. A redirect after a POST is
exercise 04, a value in a query is 17_http_client/03, and a form that comes back
with what it had is 03. Part two: decide whether an address belongs to us. That
part is new, and it only makes sense once part one works, so build part one first
and leave the hole open for ten minutes.

## Between the click in the newsletter and the page after the login there are several requests. How does the wanted page get from the first to the last, and who else could write it there?

The guard knows the address, the login page gets it, the form sends it, and the
POST uses it. In a query anyone can write it, by mailing a link. In a hidden field
too: a form on another website can post to our login. So the check belongs in the
POST, right where the address is used, and in every other place that redirects,
such as a login page that sends signed-in members on.
Asking "does this form come from our site?" instead is a trap. A stranger's form with a wrong password gets
our own form back, and the stranger's address is in its hidden field. The member types the password again,
and now the form is ours. So check the address itself, whoever sends it.
Keeping the page in a session on the server or in a signed cookie is a good answer
too, and the tests accept it. Strangers cannot write there at all. The price: two
tabs share one wanted page, so the second click wins. And the guard still has to be
careful, because the path of our own site can be "//evil.example".

## What is your first idea for "never to another website"? Write down three addresses that try to get past it.

Most people start with "it must begin with a slash". `//evil.example` does, and a
browser reads it as another host; `/\evil.example` works the same way. Next comes
"it must begin with our address", and `https://studio.example.evil.example` does.
That is the dead end: every new rule about the text has a next address, because it
is the browser that decides where a text leads. So let the same rules decide here,
and then look at the answer. One trap is left: `/a/..//evil.example` is on our
site, but its path alone is `//evil.example`. Send exactly what you checked.

## Ready? Write yes below once your answers are final.

yes
