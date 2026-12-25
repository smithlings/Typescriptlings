# Predict before you run

Read invoice.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The page needs to know which field a message belongs to. What does a schema tell you about that, and what would you have to build yourself?

Each issue of zod has a `path`, such as `["lines", 1, "cents"]`. It is found by the schema on its
way in, so it is right for any depth. Only the form of the key is ours: `path.join(".")`. The name
of the last field alone would do for the first form, and would be useless as soon as there are two
lines.

## The carpenter leaves everything empty, so the page sends "" for the texts and null for the amount. What do `z.string()` and `z.int()` say to that, and what does the carpenter read?

`z.string()` says nothing, because "" is a text like any other. That a text needs a character that is not a space is
a rule of ours. `z.int()` refuses null, and its message is "Invalid input: expected number, received null". That is
for a programmer. So both need a message of ours, but only the text needs a rule as well.

## Ready? Write yes below once your answers are final.

yes
