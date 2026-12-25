# Key

## 1

verdict: broken
cue: unbounded-fan-out
`map` calls `read` 40,000 times before the first file is there. All the pictures together are 320
GB, and the machine has 16. The files do not arrive in step with the hashing, so more and more
pictures are in memory at once, until the script is stopped or fails because too many files are
open.

The night is long enough, and nothing else needs the machine. So time is no reason to start
everything together, and memory is a good one against it. A few workers that each take the next path
from the list would keep a handful of pictures in memory. A trial with a folder of a hundred
pictures runs well and fast.

## 2

verdict: fine
cue: check-then-act
Between the check and the assignment there is an `await`, so three visitors who come at the same
moment all find `kept` empty, and all three call `load`. The race is real. But what does it cost?
Three requests that only read, for a paper that allows hundreds. Each visitor gets correct
headlines, and the last answer stays.

The second and the third visitor only do some work again, and it is work that the paper hardly
notices. In real code, look at what `load` does. If it also counted the visit or used up a paid
request, twice would be once too many.

## 3

verdict: fine
cue: unbounded-fan-out
`Promise.all` over a list, with a request for each element, is worth a second look. This list is a
constant with seven days, and no customer and no database can make it longer. Seven is less than
ten, so the service accepts them all, and the page is ready after the time of the slowest answer.

A pool with a limit would be more code, and it would never have anything to do. The 2,000 requests a
day are spread over many hours and many clients, and they say nothing about this page. That changes
when the constant becomes a range of dates that visitors choose.

## 4

verdict: depends
cue: blocked-event-loop
The open fact is which of the two programs calls it. At night, 900 ms for each photo is
the work that has to be done, and nobody is waiting for the process. In the website the same
lines stop every page for almost a second, and the limit is half a second.

Nothing in the function can tell you that. It is a plain calculation, and it is correct in both
programs. A search for its name shows who imports it, and that takes less time than thinking
about the loops. In a repository with several programs, code for the night tends to be found
useful by day. A folder that only the night program may import from keeps the answer from
changing without anyone deciding it.

## 5

verdict: broken
cue: blocked-event-loop
The `await` does pause the function, but not in a way that helps the visitors. `Promise.resolve()`
is already finished, so the rest of the function goes into the queue of microtasks. Node empties
this queue completely before it looks at timers or at the network. The function is the next in the
queue every time, and the requests wait for all 20 seconds.

The idea is right, and only the kind of pause is wrong. `await setImmediate()` from
`node:timers/promises` lets the event loop go round once, so waiting requests are answered. For 20
seconds of work a worker thread is the better place anyway. Whether a pause lets others in can be
tested: start a timer with 0 ms first, and see when it runs.

## 6

verdict: broken
cue: unbounded-fan-out
Each `Promise.all` waits for a handful of answers only. But every answer calls `count` too and opens
the next handful, while its neighbours do the same. With four answers each there are 4 requests on
the first level, then 16, then 64, then 256. The service refuses the ones above 100, and the page
shows an error for precisely the discussions that are popular.

A function that calls itself has no list whose length you could look up. What counts is the width
of a whole level of the tree. A limit belongs around `load`, so that all levels share it. Better
still is a request that returns the whole discussion at once, because 8,000 requests for one
number are too many in any order.

## 7

verdict: fine
cue: sequential-awaits
There are two awaits in a row, but the requests do not wait for each other. Both are already on
their way before the first `await`, because a call starts the work and `await` only waits for the
result. While the function waits for the photos, the schools are loading too. The page takes about
700 ms.

The usual form is `await Promise.all([load(...), load(...)])`, and it has one advantage. If the
schools rejected while this function still waits for the photos, nobody would be listening, and
Node would stop the process because of an unhandled rejection. `load` never rejects, so that
cannot happen here. In real code this is the sentence to verify, since such a promise often
holds only until somebody changes the function.

## 8

verdict: depends
cue: check-then-act
The open fact is whether `save` compares the version. If it writes only when the stored version is
still the one that was loaded, and rejects otherwise, the second phone gets an error, loads again
and adds its item to the new list. If it writes whatever it gets, the second phone replaces the
list with its own, and the milk from the first one is gone.

The field `version` is a good sign and no proof. It may only be there to show "changed 14 times".
Look into `save` for the line that compares the two versions, and for what it does when they differ.
You can also try it: load once, save twice, and see whether the second call fails.
