# Key

## a

cost: 10 minutes
61 requests, from 19 members. The other 221 are not on the list, although 90 of them were on the site last week.
The 61 are spread over the week, and there are never two members in the same minute. One of them, Mr Koch, is there four times, and once his last good
click was two minutes earlier.
The program was started again on Tuesday and on Friday. Nobody is on the list in the hour after that.

So it happens to one member at a time, and to the same ones again and again.

## b

cost: 20 minutes for each member that you call
If you have the list from check a, you call Mr Koch, and one call is enough. Without the list you would call about twelve members before
one has the trouble, and the others have one `sid` and nothing odd. In his browser there are two:

    Name  Value       Domain                  Expires
    sid   k3Qv81...   photoclub.example       in 28 days
    sid   77102       .photoclub.example      in 58 minutes

Your server only sends long random values, such as the first one. The second value is not from your program. The dot
means that the browser sends it to every address that ends in `photoclub.example`. There is one other address of this kind: since
autumn the club has had a forum at `forum.photoclub.example`, from another company, and Mr Koch was there two minutes ago.

The browser sends your server `Cookie: sid=k3Qv81...; sid=77102`. Your server splits that at each `;` and makes an object of the pairs with
`Object.fromEntries`.

## c

cost: an hour of work, and a day
There is one process. The number goes up and down gently between 420 and 430. That is more than the club has
members, because everybody who signs in again leaves an old session behind until its 30 days are over. Eight members were thrown
out during this day, and all eight sessions are still there afterwards. The server has not forgotten anybody.

## d

cost: 5 minutes
In the next week there are 58 such requests. That is as good as no change, and a stolen session
now works for a year.

## e

cost: 5 minutes for you, one for each of 240 members
On the first day nobody complains. On the second, three members do. You have the same question as before, and a few members
who no longer know their password.

## cause 1

verdict: wrong
With two copies, each request reaches one or the other, and everybody loses the session, often within a
few clicks. How many different members would then be on the list, out of the 109 who were there?

## cause 2

verdict: wrong
A new start would hit everybody who is signed in, all at the same moment. When was the program started
last week, and who was thrown out then?

## cause 3

verdict: right
The forum calls its cookie `sid` too, and it sets it for the whole domain, so the browser sends both to the website. The
text does not say which is whose. In `Object.fromEntries` the last of two equal names wins, and the number of the forum is an unknown
session. Only members who also use the forum have the trouble, and the secretary does not.

The forum's cookie ends an hour after the last visit there, and the next visit makes a new one. Browsers send the older
cookie first. Signing in deletes the old cookie of the website and sets a new one, so then the website's comes last. That is why it works until the next time.

A name that nobody else uses would do. `__Host-sid` is better: the browser accepts a cookie with this beginning only for the
one host that sends it, so no neighbour can set it. It needs `Secure`, `Path=/` and no `Domain`.

## cause 4

verdict: wrong
Then a long pause would come before each case, and everybody who takes a long lunch would be on the list. How long was the
shortest pause in the list from check a?

## cause 5

verdict: wrong
A new secret makes all old cookies worthless at once. That looks the same as forgotten sessions: everybody, at one moment. Did
the list have such a moment?

## order

moves: a, b
cue: untrusted-text
"At random" is what it looks like to one member. The first question is whether it hits everybody at once, everybody now and
then, or only some. The log answers it in ten minutes. One at a time rules out a new start and a new secret, two minutes
rule out a pause, and 221 members without trouble rule out a second copy. What is left must be something
in the browsers of those 19. And now you know whom to call.

Calling members without the list also leads there, but only one in about twelve has the trouble. That is half a day and not half an
hour, and a browser without the trouble does not tell you anything.
Checks d and e change something without knowing what is wrong. The quiet day after e is the dangerous
kind of answer, because it looks like a repair.

When a cookie arrives, you see its name and value, and not who set it. If two have the same name, programs differ: this one takes the last,
and `getCookie` from Hono takes the first.
