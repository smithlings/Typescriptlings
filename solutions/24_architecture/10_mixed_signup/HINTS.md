Hints for this exercise, from far to near. Take one at a time.

## Two failing tests, two places

The createdAt is the wrong time, and an outage comes back as 409 and
every conflict is logged. Find the line responsible for each.

## The clock is injected and unused

SignupService keeps a clock in a private field, and signup reads the real
time instead.

## The handler treats every error alike

postSignup's catch logs and answers 409 for anything. The repository
already throws ConflictError for a taken email; only that error is a 409,
with its own message and no log. Everything else is logged and is a 500.
