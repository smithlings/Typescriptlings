Hints for this exercise, from far to near. Take one at a time.

## Follow the loading order

Start at permissions.ts. Its first line imports users.ts, so users.ts runs
to the end before the next line of permissions.ts runs.

## What does users.ts need?

users.ts needs ROLES at the moment it loads, and ROLES is defined in the
module that is still waiting for users.ts.

## Break the cycle

Put what both modules need in a module that imports neither of them.
roles.ts is waiting for it; then both files import from there.
