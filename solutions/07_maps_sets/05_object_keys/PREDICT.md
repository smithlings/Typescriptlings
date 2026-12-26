# Predict before you run

Read session_cache.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test stores tok_1 under { userId: "u1", device: "phone" }, then asks for a new object with the same fields. What does `get` return?

It returns undefined. A Map compares objects by identity, as === does. The
second key has equal fields, but it is another object, so to the Map it is
another key.

## If #tokens were a plain object indexed with the key object, what would two different users' sessions do?

They would share one entry. A plain object turns every key into a string,
and each of these key objects becomes the same string, "[object Object]".
The second user would overwrite the token of the first one, and the first
would then get the token of the second.

## Ready? Write yes below once your answers are final.

yes
