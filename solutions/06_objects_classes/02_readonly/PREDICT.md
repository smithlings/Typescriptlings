# Predict before you run

Read config.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## AppConfig marks allowedOrigins readonly. Does this file compile, and after `withOrigin(base, "https://app.example.com")`, what does `base.allowedOrigins` hold?

It compiles, and base.allowedOrigins holds both origins. readonly on the
field only stops `config.allowedOrigins = ...`; the array inside is a plain
string[], so push changes the caller's array, and the returned config is
the same object as the one passed in.

## If base had been made with Object.freeze, would the push throw?

No. Object.freeze is one level deep too: the frozen object's fields
cannot be reassigned, but the array they point to is not frozen.

## Ready? Write yes below once your answers are final.

yes
