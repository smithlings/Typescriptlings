# Key

## board.ts:41

kind: problem
also: 38, 39, 40, 42, 43, 48
cue: untrusted-text
`URL.canParse` says whether a text has the form of an address, and `javascript:alert(1)` has
it. The browser runs such a link when somebody clicks on it, on your page and with the
rights of the member who is signed in. Anybody can join, so anybody can write one.

The escaping is right, and that makes the line look safe. `html` keeps the text from leaving
the attribute, but it does not judge what the attribute means. So ask of each `href` which
addresses may stand there, and allow those: `URL.parse(word)?.protocol` has to be `https:`
or `http:`. That also helps with an ordinary notice, where "Seating:" becomes a link today,
because a word with a colon at the end parses as well.

## board.ts:55

kind: problem
also: 21, 22, 23, 58
cue: shared-mutation
`reverse` turns the array around in place, and `all` returns the array of the board itself.
The first visitor sees the newest notice at the top. The second one turns it back and sees
the oldest. A notice that is added after an odd number of visits ends up at the wrong end
for good.

The new test loads the page once, so it is green. Two loads would have shown it. When a
method with a harmless name works on an array that came from elsewhere, ask who else holds
it. `toReversed()` makes a copy and is the whole repair. The board could also return
`readonly Notice[]`, and then the compiler would refuse the line. Either comment is a good
one here.

## board.ts:69

kind: problem
also: 32
cue: floating-promise
Not waiting is what the description asks for. But nobody hears about it when the mail fails,
and Node ends the process on a rejection that nobody handles. The mail server is down for
some minutes nearly every week. The first notice in that time takes the website down, and
every notice of the term is gone, because the board lives in memory.

`void` looks as if somebody had thought about it, and it quiets the linter. It throws away the
result and does nothing about the failure. `mailAll(...).catch(...)` with a line for the log keeps
everything the description promises. In real code a promise that may fail alone always gets
its `catch` at the place where it is let go.

## board.ts:70

kind: fine
cue: repeated-effect
A status of 303 for something that worked can look odd, and so can an answer without a page
in it. It tells the browser to fetch `/board` with a GET. The page that the member ends up
on can be loaded as often as they like, and the form is not sent again.

The old line answered the POST with the page itself, so a reload pinned up the same notice
twice. A 302 works in most browsers too, and 303 says exactly what is meant. The two answers
with 422 above stay as they are for a good reason: nothing was saved, so nothing can happen
twice, and the member gets the text back to shorten it.

## board.ts:66

kind: fine
cue: utf16-length
`length` counts UTF-16 units, so an emoji uses up two places or more. For a limit that is shown to
people, or for a text that is cut, that would matter. Here the comment on `MAX_LENGTH` says that
nobody counts exactly, the text is never cut, and the message to the member does not name a
number.

So the unit is a detail, and a count of real characters would add code without helping anyone. Ask what
happens at the border: a notice with a thousand emoji and one more is refused and comes back in the
form. That is no loss. If the text went into a database column with a fixed size, the unit
of that column would be the one to use.

## board.ts:40

kind: style
The parentheses in the pattern keep the spaces and line breaks between the words, which
`split` would otherwise throw away. That deserves a comment, because the next reader may
take them for a slip and remove them. It works as it is, and the text comes out unchanged,
so nothing goes wrong for a member. In a review with three problems that reach the members,
it is better to keep this one for later, or to add it at the end and say that it is only a
wish.

## board.test.ts:31-36

kind: extra
also: 12, 38, 44
cue: weak-test
Each new test tries the new behaviour once, on its good day. The page is loaded a single time, the
address starts with `https`, and the mail always goes out. The three problems lie just beside
that path: a second load, another kind of address, a mail that fails.

That is why the tests are green. For each test, ask which small change of the input the author
did not think of. A second `read()` in the test for the order takes one line, and it would have
turned red. Asking for that line is often kinder than explaining the bug, and the test stays
when both of you have forgotten the review.

## board.ts:68-69

kind: extra
cue: unbounded-fan-out
Every notice sends a mail to every member, and nothing limits how many notices one member may
write. Anybody can join, so a stranger can use the board to send as much spam as they like, from
the choir's own address. The mail provider may then block the address for the ordinary mails too.

The description mentions both facts, a few lines apart, and each of them is harmless alone.
When a request sets off something that reaches many people or costs money, ask how often one
person may do it. A limit per member and hour would do here, or one mail in the evening with
all the notices of the day.
