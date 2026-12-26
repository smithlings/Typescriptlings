# Key

## sync.ts:47

kind: problem
also: 44, 45, 46
cue: check-then-act
Line 44 asks whether a sync is running, and line 47 says that one is. In between stands an `await` that takes a few
seconds with a full card. In this time a second call finds `#busy` still false. Both calls get the same list, and every
photo is uploaded twice. It is no rare case either: `run` is called every ten minutes and also when a card goes in.

The line was moved for a good reason, the wheel. But `#busy` had two jobs, and only one of them was in the
colleague's mind: it also keeps the second call out. Set it before the first `await`, as it was, and give the wheel a
field of its own.

## sync.ts:50

kind: problem
also: 20, 21, 55
cue: missing-signal
`AbortSignal.timeout` starts to count when it is called. It used to be called for each photo, and now it is called once, in front
of the loop. So the minute belongs to all photos together. In 60 seconds four at a time bring 80 photos to the
gallery, and the other 720 fail within a moment.

The line has the same two parts as before, and the limit is the same number. Only its place is new. The test has ten
photos, and they need no time. When something with a clock moves out of a loop, ask whose time it
measures now. One limit for everything can be right, too. Then it has to fit the whole job, and the
comment at the top has to say so.

## sync.ts:57

kind: problem
also: 58, 55, 62, 63
cue: swallowed-error
The old `catch` had a line that is gone: `if (signal.aborted) throw err;`. Without it, Cancel is a failure like any other. The four
running uploads reject, and each loop goes on to the next photo, whose signal is aborted already. So all that is left lands in
`failed`, and `run` resolves. The photographer pressed Cancel and sees 700 photos in red that "could not
be uploaded", although nothing is wrong with them.

The comment above `run` still promises that it rejects. A `catch` without a name for the error is worth a second look: it
says that every error means the same here. One of them does not.

## sync.ts:51

kind: fine
also: 53
cue: check-then-act
Four loops over the same list look as if each photo would be uploaded four times. That would be so with `photos`. But `queue`
is one iterator, and an iterator remembers how far it has come. Each loop takes the next photo that nobody has
taken yet.

Can two loops take the same one? No, because there is no `await` between asking for the next photo and getting it. Only the upload
waits. That is a short and common way to work on a list with a fixed number of helpers. Watch for one thing: with a generator in
place of the array iterator, the first loop that ends early closes it for all of them.

## sync.ts:56

kind: fine
cue: check-then-act
Four loops add to the same number, and after an `await`. That is how
counts get lost in many programs. Here nothing is lost, because reading `uploaded`, adding one and writing it happen in one go,
after the wait. No other loop gets a turn in between.

It would be wrong as `report.uploaded = before + 1` with a `before` that was read in front of the upload.
The question is never how many write, but whether there is an `await` between reading and writing.

## sync.ts:22

kind: style
The limit has a comment and this number has none. "The gallery takes up to six" would save the next reader a question. But the
name says what it is, and the description of the change says why. It is no reason to hold it up.

## sync.test.ts:25-40

kind: extra
cue: weak-test
This test is about the second call, and it is green, although the second call gets through. It waits for `started`, so it calls again when
the upload is running and `#busy` is long set. The folder in the tests answers at once, so the seconds in which the
door stands open do not exist here. A folder that the test opens by hand would show it. The Cancel button has no test at all, before or
after the change.
