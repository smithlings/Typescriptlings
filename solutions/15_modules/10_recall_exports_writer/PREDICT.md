# Predict before you run

Read manifest.ts and manifest.test.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## Which idea from an earlier chapter do you think this is?

undefined and null are not the same in JSON.

## Where in the code?

The loop that sets `exports[pattern] = undefined`. JSON.stringify leaves
that key out, so package.json has no entry for the private folder. A public
pattern such as "./*" then matches the files in it, and Node lets everybody
import them.

## Ready? Write yes below once your answers are final.

yes
