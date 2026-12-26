# Predict before you run

Read config.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## AppConfig marks allowedOrigins readonly. Does this file compile, and after `withOrigin(base, "https://app.example.com")`, what does `base.allowedOrigins` hold?

It compiles, and base.allowedOrigins holds both origins. `readonly` on the
field only forbids `config.allowedOrigins = ...`. The array inside is an
ordinary string[], so push is allowed. withOrigin also returns the object it
was given, so the caller has one config and not two.

## If base had been made with Object.freeze, would the push throw?

No, the push would work. Object.freeze goes one level deep, like readonly:
the fields of the frozen object cannot be assigned again, but the array that
a field points to is not frozen. Only `Object.freeze(base.allowedOrigins)`
would make the push throw.

## Ready? Write yes below once your answers are final.

yes
