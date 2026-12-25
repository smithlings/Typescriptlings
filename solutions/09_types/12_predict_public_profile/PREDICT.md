# Predict before you run

Read profile.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## `type Slim = Omit<User, "emial">` has a typing error. What does the compiler say? And what does it say to `Pick<User, "emial">`?

To `Omit` it says nothing: `Omit` takes every key, also one that is not there, and then takes nothing
away. In profile.ts that has happened to the hash of the password. To `Pick` it says that `"emial"` does not
satisfy the constraint `keyof User`.

## Say `PublicProfile` is spelled right. What does the browser get from `toPublic(ada)`?

All six fields, email and hash included. `return user` hands over the object as it is. A type
removes nothing. It only says what the code after it may read. The compiler agrees, because
an object with more fields than needed fits.

## Next year `User` gets a field `phone`. What happens to `PublicProfile` and to `toPublic`, once with `Omit` and once with `Pick`? Which would you take, or would you write an interface by hand?

With `Omit` the phone number is public at once, in the type, and nobody has decided that. With `Pick` it stays
private until somebody adds it.

For four fields an interface written by hand is just as good, and easier to read. `Pick` follows when the type
of a field changes. We take `Omit` when a new field should come along by itself, for example for a
copy of an order without its id. Whatever you take, `toPublic` has to build the object field by field.
If one of them is missing there, the compiler tells you which.

## Ready? Write yes below once your answers are final.

yes
