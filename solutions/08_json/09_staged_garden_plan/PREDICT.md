# Predict before you run

Read plan.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## In a year the app has changed and the old files are still there. You open one of them. What would you like to find in it, and what must your code do with it? Write down what you think now, and build only what the tests ask for.

The version of the file, before anything else. Then the code knows which fields to expect, and it can
refuse a file that is newer than itself, before it saves it and loses half of it. Here the first files have
no version, so "none" has to mean "old".

Three things belong together. The file has a type of its own, `PlanFile`, because it is not the plan: it
has texts where the plan has a Date and a Map. It has a version. And there is one place that turns an
old file into a plan of today, so that the rest of the app never hears about old files.

## `save` could be `JSON.stringify(plan)`. When is that enough?

As long as the plan holds only texts, numbers, booleans, lists and plain objects, and as long as nobody
renames a field in `Plan`. It is right for the first stage. A Date comes back as a text, a Map
as `{}`, and a new name in the code changes the files without a word.

## Ready? Write yes below once your answers are final.

yes
