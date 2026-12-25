# Predict before you run

Read client.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## What is the smallest version that you would dare to ship to a practice with one user who clicks one thing at a time? What does it leave out?

One request: send it, and after a 401 renew, then send it once more. Only once, or
an address that always says 401 is asked for ever. That is 04_functions/06 and
17_http_client/04 together, and it needs a request that can be sent a second time.
It leaves out everything that happens at the same moment.

## A 401 has just arrived. In which different situations can that happen on this page, and what should the client do in each?

There are four. The login is over and nobody has noticed: renew. A renewal is under
way: wait for it. A renewal is over already, and this answer was just slow: send
again. The address refuses everybody: give the 401 back.
The first idea sees only two of them: "is a renewal under way? then wait for it,
otherwise start one". That is right for nine of the ten. The dead end is the tenth:
it left with the old token, the answer took three seconds, and by now the renewal is
over. No renewal is under way, so it starts another one for the same login, and that
locks the account. The question has to be: is the token that _this request used_ still the one we have? So each
request must remember what it was sent with. A number that counts up with every new
login does the same.

## What can go wrong with the renewal itself, and what happens then to those who are waiting, and to the next click?

It can be refused, or the connection breaks. All who wait must hear it, or their
promises never settle and the page shows a spinner for ever. After that the client
has to forget the failed attempt. A promise that is kept after it has rejected
answers every later click with the old error, also when the network is back.
It can also take very long. Then the user signs in again, and there are two new
tokens: the typed one, and later the one from the slow renewal. The typed one has to
stay, so the renewal may only replace the token that it was started for.
And the typed one expires as well, two hours later. If the slow renewal still hangs then,
nobody may wait for it: it belongs to another login. So a renewal has to be kept together
with the token that it is for.

## Ready? Write yes below once your answers are final.

yes
