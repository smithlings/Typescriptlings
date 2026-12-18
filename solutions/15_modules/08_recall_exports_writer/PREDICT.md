# Predict before you run

Read manifest.ts and manifest.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

undefined versus null in JSON (08_json/05_undefined_vs_null):
JSON.stringify drops a key whose value is undefined.

## Where in the code?

The loop that blocks private patterns sets exports[pattern] = undefined,
so "./internal/_" never reaches package.json and "./_" lets it through.

## Ready? Write yes below once your answers are final.

yes
