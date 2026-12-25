# Predict before you run

Read permissions.ts and users.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test imports permissions.ts. What happens while it loads: does it load, does defaultUser.role end up undefined, or something else?

It does not load. It throws "ReferenceError: Cannot access 'ROLES' before
initialization". permissions.ts imports users.ts, so Node runs users.ts
first, and that reads ROLES before permissions.ts has created it. An import
is a live link to the variable of the other module and not a copy. A const
that has no value yet cannot be read, so you get an error and not undefined.

## Which file, and which line, does it go wrong in?

It goes wrong in users.ts, at `role: ROLES[0]`, although the test only
imported permissions.ts. The line is correct by itself. It only runs too
early.

## Ready? Write yes below once your answers are final.

yes
