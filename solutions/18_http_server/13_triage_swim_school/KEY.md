# Key

## 1

verdict: broken
cue: swallowed-error
`c.json` without a number answers 200, and `res.ok` is true for everything from 200 to 299. So the parents
of the child that got no place read "See you at the pool!", and nobody looks at the word `error` in the body.

The code sees the failure and even describes it. It only tells it in a place where this caller does not
look. A 409 would do here. Before you choose a number, ask what the program at the other end does with it: this one
sends again only when it gets no answer at all, so a 409 reaches the screen.

## 2

verdict: fine
cue: swallowed-error
The course exists, the caller may not see it, and there is a status code for exactly that: 403. But the
answer itself says something. With 404 for free numbers and 403 for foreign ones, a school can
count from 1 upwards and learn how many courses the others have.

Here both cases get the same code and the same sentence, so nothing can be told apart. The price is that
somebody with the wrong key looks for a mistake in the number. If only members of one school used the server, 403
would be friendlier. In code like this, look for a difference that is left over, such as another text in the body.

## 3

verdict: broken
cue: unchecked-outside-data
`as { places: number }` is a promise to the compiler and checks nothing. Send `-20`: it is not greater than what is free, and
taking away minus twenty adds twenty. The course now sells places that the pool does not have. With `"three"` the comparison
is false as well, `free` becomes `NaN`, and from then on no group is ever too large.

The line below looks like a check, and that makes the hole hard to see. It assumes a sensible number and asks only whether it
fits. A real check comes first: is it a whole number, and is it at least 1? A type alone, also one from a schema,
would let `-20` through.

There is no `await` between the comparison and the subtraction, so two groups at once are no problem.

## 4

verdict: fine
cue: swallowed-error
One path ends without `next()`, and that looks forgotten, because the other one has it. It is the purpose of this function. In
Hono, a middleware that returns an answer ends the request there, and the routes behind it never run.

Two things have to be right, and they are. The answer is returned and not only made. And the routes are added later, so
they stand behind the check. If somebody added a route before this `use`, it would stay open during
the cleaning.

## 5

verdict: broken
cue: swallowed-error
`c.json` sends nothing. It makes an answer and gives it back, and here nobody takes it. The code goes on to
`next()`, the badge is written down, and a stranger reads 204. Neither the compiler nor Hono says a word.

You can find this without knowing Hono well: after a refusal, no line may follow that does the work. Read on from the
closing brace of the `if` and ask what happens next. The repair is a `return` in front of `c.json`. A test for it has to ask
whether the badge was awarded, and a stranger without a key has to send the request.

## 6

verdict: broken
cue: repeated-effect
A GET only asks for something. Programs rely on that and send one whenever it suits them: mail filters
that check links, previews in a chat, browsers that load a page before you click. Here each of them cancels Mia's
lesson, and the parents find out at the pool.

The random code keeps out people who guess. It does not help against a program that was handed the link. The
usual repair has two steps: the GET shows a page with a button, and the button sends a POST. The same goes for
links that confirm an address or end a subscription.

## 7

verdict: fine
cue: sequential-awaits
Three awaits in a row are a reason to look for `Promise.all`. Then follow the arguments: the course number comes from the
child, and the trainer's from the course. None of the three can start earlier.

Fifteen milliseconds are also far below what was promised. If it had to be faster, one query with two joins would save two
trips to the database. If the page also showed the weather, that request would not need the child, and it
should start at the same time.

## 8

verdict: depends
cue: shared-mutation
The fact that flips it is how many processes run this server. `kept` lives in the memory of one. If the `PUT` reaches process A,
then process B goes on showing the old timetable until it is started again. Half of the parents stand at the
pool at the wrong time.

With one process the code keeps its promise, because `kept` is filled before the first request and every change passes through it. That is common for a small school,
and then this is the right amount of code. In real code you find the answer in the start script or in the settings of the
host: look for `cluster`, for "instances" or "replicas". With several processes, let the value expire after a
minute and say so, or ask the store each time. A thousand reads an hour are few.

## 9

verdict: depends
cue: untrusted-text
The fact that flips it is who writes `X-Forwarded-For`. The server sees only the connection from the proxy in front of it, so a proxy
puts the visitor's address into this header. If ours always _replaces_ what was there, the code is right. If there is no
proxy, or if it adds the address behind the text that the visitor sent, then the visitor chooses the text. A new one for each try, and
the limit is never reached.

Without a proxy and without the header, all visitors are called "unknown", and five wrong passwords lock everybody out. In
real code, look at the configuration of the proxy, and send one request with a made-up header to see what arrives. Many
frameworks have a setting such as `trust proxy` for this, and it has to fit the proxies that are really there.
