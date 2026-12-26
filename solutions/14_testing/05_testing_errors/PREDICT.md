# Predict before you run

Read profile.ts and profile.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test "a 503 rejects with NotFoundError" contradicts the doc comment. Does node --test mark that test as passed or failed?

It is marked as passed. The test calls assert.rejects without `await` and is
over at once, before the promise has settled. At that moment nothing has
failed yet, so Node counts it as a success.

## Does profile.test.ts as a whole pass or fail, and what does the output say about it?

The file fails, although the wrong test has its tick. A moment later
assert.rejects rejects with an AssertionError, and nobody is waiting for it.
Node reports that the test "generated asynchronous activity after the test
ended" and fails the whole file. The message names the test and its line,
but in a long run it is easy to miss.

## Ready? Write yes below once your answers are final.

yes
