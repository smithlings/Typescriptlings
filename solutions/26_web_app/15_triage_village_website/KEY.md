# Key

## 1

verdict: broken
cue: repeated-effect
A redirect starts a new request, and that one knows only what stands in its address. Here this is `error=date`. The title and the long
description were in the body of the POST, and that is gone. The club gets the message about the date and an empty form.

A 303 after a POST is right when something was saved, because then a reload is harmless. Here nothing was saved, so there is nothing to protect. Answer
the POST with the form itself, status 422, and the values in the fields. The look of the code misleads: both ways out
end with a redirect, and that seems tidy.

## 2

verdict: fine
cue: unchecked-outside-data
`HttpOnly` is missing, and for the session cookie that would be a hole: a script that somebody smuggled into the page could
send the session away. But this cookie says "large", and that opens no door. The page's own script has to read it, and
with `HttpOnly` it could not.

So the rule is not "every cookie gets `HttpOnly`". Ask what somebody could do with the value, and who has to read it. Two more
things are right here: only two values can ever be stored, whatever the form sends, and `maxAge` keeps the
cookie when the browser is closed.

## 3

verdict: broken
cue: untrusted-text
The author needed `raw` for one tag of his own, `<mark>`. But `raw` holds for the whole text, and the rest of it comes from the people who write
notices. A notice such as `Bicycle <img src=x onerror=...>` runs its script in the browser of everybody who searches for
"Bicycle".

The heading shows the same word and is safe, because it goes through `html`. That makes the page look careful. The repair
cuts the notice at the word and builds the pieces with `html`: escaped text, then a `<mark>` around the escaped word, then escaped
text again. As soon as `raw` gets something that is not written in the code, ask who wrote it.

## 4

verdict: depends
cue: untrusted-text
The fact that flips it is where `body` comes from: who can write it, and what happens to it before it is stored. If the clerk writes the news and
nobody else can, or if every text goes through a program that removes scripts, then `raw` is right. Without it, visitors
would read `<b>` instead of bold words.

If clubs can send in news as well, and the text is stored as it came, then each of them can run a script in the browser of every
visitor. In real code, look for each place that writes this column, also for an import and for old
rows from the time before the cleaning. A library that cleans HTML with a list of allowed tags is the usual
answer. Do not write one yourself.

## 5

verdict: fine
cue: repeated-effect
A POST that is answered with a page and not with a redirect: in exercise 04 that was the fault. But the redirect has a purpose. It keeps a
reload from doing the work twice. Here the work is to look up a price. Do it ten times, and it is the same as once.

The browser will ask on a reload whether it should send the form again. That is not nice, and a GET would be
the better method: the page would have an address that you can send to somebody. That is a suggestion and no fault, because the
page keeps what it promises. Ask what is different after the second request. If nothing is, no redirect is
needed.

## 6

verdict: broken
cue: half-done-write
`deleteCookie` asks this one browser to forget the number. The entry in `sessions` stays, so the number is
still worth something. Whoever has copied it is signed in as before, and signing out has not changed that.

When you try it yourself, everything looks right: you click, and you are out. The fault is what did not happen on the server. The login takes
all the care it can, with a long random number and three attributes, and that draws the eye to the wrong half. The
repair is one line, `sessions.delete` with the number from the cookie. The order of the two does not matter. An end of its own
for each session would help those who never sign out.

## 7

verdict: depends
cue: unchecked-outside-data
The fact that flips it is whether a form on another website can use the member's cookie. The route checks who is signed in. It does not check who
wrote the form. If the login sets the cookie with `SameSite=Lax`, the browser leaves it out when another
site posts to `/phone`, and the answer is 401. The same goes for a guard like the one in exercise 06 in front of all routes.

Without both, a page somewhere else can hold a hidden form with another number. The member opens that page, and at the next fire
the wrong telephone rings. Some browsers treat a cookie without `SameSite` like `Lax`, and others do not, so do not
rely on it. In real code you find the answer in two places: the line that sets the cookie, and the `app.use` lines
before the routes.

## 8

verdict: fine
cue: untrusted-text
The words seem to be made safe twice, and doing that twice is often a mistake: then the page holds `&amp;amp;`, and people read `&amp;`. But these are two different steps for
two different readers. `encodeURIComponent` is for the address, where a `&` would begin the next parameter. `html` is
for the page, where a quote would end the attribute.

The archive gets back exactly what was typed, and that is the test: encode, let the browser and the server decode, and compare. If
`encodeURIComponent` were missing, the archive would search for "Tom " only. One more thing is good here: the address begins with a fixed
path. If all of it came from the visitor, `javascript:` at its beginning would be a program, and no escaping
helps against that.

## 9

verdict: broken
cue: repeated-effect
All the protection is there, and none of it works for a GET. The guard lets every GET through, because a GET only reads. `SameSite=Lax`
sends the cookie along when somebody follows a link. So a villager writes a notice with a link to `/notices/12/delete`, the clerk clicks, and
notice 12 is gone. The check for the clerk says yes, because it is the clerk.

The mistake is the method. A delete button in a small form with `method="post"` looks the same, and then the guard and the cookie do
their work. Remember it the other way round, too: both kinds of protection rely on you never changing
anything in a GET.
