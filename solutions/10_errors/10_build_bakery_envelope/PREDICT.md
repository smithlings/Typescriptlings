# Predict before you run

Read BAKERY.md and bakery.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which combinations of `data` and `error` can stand in a body, and what do you do with each?

Four, not two. Data and no error is a success, also when the data is 0. An error and no data is the
bakery saying no. Both, or none of the two, is not an answer: BAKERY.md rules it out, so somebody
has changed something, and guessing would hide it. A field that is missing belongs to this last
group as well, because `undefined` is not `null`.

## Who can do something about "no rye bread today", and who about a body that makes no sense? What does that mean for the return value?

The customer can choose another bread, so the first is an ordinary result and the page shows it. Only
a developer can do something about the second, and the page cannot go on. So the first is returned, and
the second is thrown, with everything that helps to find it: the request id and the first error.

## Ready? Write yes below once your answers are final.

yes
