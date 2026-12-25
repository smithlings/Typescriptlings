# Predict before you run

Read maps.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Five hundred callers want the same map. What do they share, and where does the second one find it?

The promise of the drawing, and not the finished map: the map comes too late to share.
The promise goes into a Map before the first `await`, so that the second caller finds it
there. When it settles, it goes out again. If it stays there after an error, everybody
gets that old error for ever.

## The drawing takes an AbortSignal. Whose signal is it?

Nobody's. The first idea is to pass on the signal of the caller who starts the drawing. That
is right as long as each caller has a drawing. Once it is shared, the first phone that goes
into a pocket takes the map away from all the others. No signal at all is wrong too: then a map
is drawn to its end for nobody. The drawing needs an AbortController of its own, and
somebody has to know how many callers still wait.
So each caller waits for two things, the shared promise and its own signal, and whichever
comes first is the answer.

## Who leaves, and when, so that your first idea goes wrong? Name at least two moments.

The first caller leaves while others wait: the drawing must go on. The last one leaves:
the drawing must stop. The next caller comes right after that, while the stopped drawing has
not ended yet: it must not join it, or it gets an error that has nothing to do with it. And when
the stopped drawing ends at last, it must not clear away the new one, which has the same
name in the Map.

## Ready? Write yes below once your answers are final.

yes
