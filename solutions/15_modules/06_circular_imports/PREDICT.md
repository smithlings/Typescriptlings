# Predict before you run

Read permissions.ts and users.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test imports permissions.ts. What happens while it loads: does it load, does defaultUser.role end up undefined, or something else?

It throws ReferenceError: Cannot access 'ROLES' before initialization, and
nothing from permissions.ts can be used. Node sees that permissions.ts
imports users.ts and runs users.ts first. users.ts reads ROLES, which is a
const that permissions.ts has not reached yet. An import is a live link to
the other module's variable, not a copy, so it is not undefined: it is a
const in its temporal dead zone.

## Which file, and which line, does it go wrong in?

users.ts, at `role: ROLES[0]`, although the test only imported
permissions.ts.

## Ready? Write yes below once your answers are final.

yes
