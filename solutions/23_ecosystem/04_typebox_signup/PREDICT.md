# Predict before you run

Read signup.ts, then write your answer under each question and save. The runner does not run the
tests until every question has an answer. It keeps your first answers, so you can compare them with
what the tests show.

## As shipped, what does readSignup return for { item: "lamp", day: "saturday", phone: "no idea" }?

It returns the signup, as if all were well. JSON Schema has no format "phone", and TypeBox accepts
every text for a format that it does not know, without an error. arktype and zod have no such trap:
a misspelled check does not compile there or throws at once.

## As shipped, what does it return for a good signup that also has paid: true?

It returns the signup with paid: true still in it. arktype does the same, zod would have left the
key out. The value is never copied or changed: you get back the object that you gave it.

## Which of these does it accept: a good signup without note, with note: undefined, with note: null?

The first two. Type.Optional means that the key may be missing, and TypeBox takes undefined for
missing, as zod does. arktype refuses undefined here. All three refuse null. A signup that arrives
as JSON never has undefined in it, but often null, so write Type.Union([Type.String(), Type.Null()])
if null is to be allowed.

## Ready? Write yes below once your answers are final.

yes
