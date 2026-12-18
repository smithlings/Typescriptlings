Hints for this exercise, from far to near. Take one at a time.

## Count the loops

The job retries each payment 3 times. Read what each of those attempts
calls.

## Retries nest

The gateway's capture wraps its request in a retry of its own, so each of
the job's 3 attempts makes 3 requests. Its doc comment already says it
makes one attempt.

## One attempt in the client

Remove the retry from capture and make the request once, throwing on a
non-200 answer as it does now. The job keeps its retry.
