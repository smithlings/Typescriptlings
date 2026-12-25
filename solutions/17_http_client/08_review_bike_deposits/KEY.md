# Key

## deposits.ts:49

kind: problem
also: 24, 25, 45, 46, 48
cue: repeated-effect
A request that timed out may still have done its work. The comment on `hold` says that each
request starts a new hold, so a slow Saturday can put 150.00 on the customer's card two or
three times, and `hold` returns only the last one. Nobody knows the others exist.

`find` goes through the same helper and is fine, because reading twice changes nothing. So
the question to ask of a retry is what the call does, not how the loop is written. It would
be right here too if the service accepted an idempotency key, one id sent with
every attempt, and ignored the repeats.

## deposits.ts:56

kind: problem
also: 52, 53, 54, 57
cue: swallowed-error
The old catch looked for a 404 and passed everything else on. The new one turns every
failure into undefined: a 500, a timeout, a wrong password for the service, a reply that is
not a deposit. For undefined the desk page shows "Take deposit", so during an outage the
staff charge customers who have already paid one.

The removed lines are what gives it away. Read them as carefully as the new ones, because
each condition was put there for a reason. A catch without a variable is fine when every
failure means the same to the caller, as with a picture that falls back to a grey box. Here
"there is none" and "I could not find out" lead to different actions.

## deposits.ts:62

kind: problem
also: 35
cue: missing-signal
`init` already carries the caller's signal, and the property written after the spread
replaces it. The request now stops after five seconds and for no other reason, although
the description and the comment on the class both promise that a closed page stops it.

The line reads like an improvement, and half of it is one: before, nothing limited the wait.
`AbortSignal.any([init.signal, AbortSignal.timeout(5000)])` keeps both reasons to stop, once
the type says that `init.signal` is always there. In real code this shows up as servers that
stay busy with requests nobody is waiting for.

## deposits.ts:27

kind: fine
cue: floating-promise
`return await` looks like one word too many, and in most places it is. Inside a try it does
real work. Without the await, the function would leave the try with a pending promise, the
catch below would never see a failure, and nothing would be tried a second time.

So the thing to check is whether a try, catch or finally surrounds the line. If it stood
alone in the function body, removing the await would change nothing for the caller. The
new test for the 503 answer would fail if someone tidied this up, which is a good reason to
leave a line alone in a review.

## deposits.ts:55

kind: fine
cue: repeated-effect
This is the retry that may look as risky as the one in `hold`, and it is safe. A GET only
reads. If the first answer is lost, the second request finds the same deposit, and the
customer's card is not touched.

The id is a number, so it needs no escaping. In real code, check that the GET really only
reads: some older services have a GET that changes things.

## deposits.ts:30

kind: style
The 200 could be a named constant next to `ATTEMPTS`. It is used once, on a line that
says what it is for, and the wait passes the caller's signal on. Naming it would be a little
nicer. In a review with three problems that cost customers money, a remark like this makes
the others easier to miss, so keep it to yourself or fix it the next time you are in the
file. It would be worth a comment if the same number stood in three places and had to stay
the same in all of them.

## deposits.ts:63

kind: style
This line is not part of the change. `PaymentError` keeps the status and drops the text that
the service sent with it, and that text might help when somebody reads the log. It was
like that before, and nothing in the description depends on it. A wish about old code is
better off in a pull request of its own, where it does not hold up this one.

## deposits.ts:29

kind: extra
also: 23
cue: repeated-effect
This line decides which failures get another try. The usual question about such a line is the
429, which means "too many requests, come back later". It is a 4xx answer for which waiting
helps, and here it would be thrown at once. The description says that this service never
sends one, so the line is right as it stands. Asking for that fact in the code comment is
fair, because the next reader has not seen the pull request.

A reply that is not a deposit is tried again too. For `find` that costs little. For `hold` it
is the problem at line 49 again: the money may already be held.

## deposits.test.ts:29-33

kind: extra
also: 35, 37
cue: weak-test
The new tests try the retry on `find`, which is the harmless half. For `hold` they check only
that a 422 is not sent again. Nothing tests the five seconds, a page that is closed, or
`find` during an outage, and those are the promises in the description.

That is why the tests are green over three problems. When you review, compare the list of
tests with the list of promises before you trust the colour. A test that sends a 503 to
`hold` and counts the requests would have made the author stop and think. In real code,
asking for the missing test is often the kindest way to point at a bug.
