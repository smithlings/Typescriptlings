# Predict before you run

Read profile.ts and profile.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test "a 503 rejects with NotFoundError" contradicts the doc comment. Does node --test mark that test as passed or failed?

Passed. The test function calls assert.rejects without awaiting it and
returns at once, so the test is over before the promise settles. Nothing
had failed yet when the runner recorded the result.

## Does profile.test.ts as a whole pass or fail, and what does the output say about it?

It fails. A moment later assert.rejects rejects with an AssertionError
nobody is waiting for. Node reports that the test "generated asynchronous
activity after the test ended" and fails the file, without a failed test
to point at. The test that is wrong still shows a tick, and in a long run
that one line is easy to miss.

## Ready? Write yes below once your answers are final.

yes
