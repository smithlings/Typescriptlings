# Predict before you run

Read session_cache.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## The test stores tok_1 under { userId: "u1", device: "phone" }, then asks for a new object with the same fields. What does `get` return?

undefined. A Map compares keys by identity, like ===, and the second
object is a different object even though its fields are equal.

## If #tokens were a plain object indexed with the key object, what would two different users' sessions do?

Collide. An object turns its keys into strings, and every plain object
becomes "[object Object]", so the second user would overwrite and read the
first user's token.

## Ready? Write yes below once your answers are final.

yes
