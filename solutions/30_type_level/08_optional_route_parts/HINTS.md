Hints for this exercise, from far to near. Take one at a time.

## Stage 1: two kinds of names

`Names` already gives you `"lang?" | "team"`. `[Name in Names as ...]` can rename a key while it goes
through them, and `never` drops it. With one mapped type for the names that end in a question
mark and one for the others, you can join the two with `&`. If one of the two is empty, the result
takes almost anything, even a text. One more mapped type over `keyof` makes it a single object type.

## Stage 1: the second argument that comes and goes

There are three lists to choose from: none, one that may be left out (`[values?: X]`), and one
that has to be there. The header shows the question for the first. For the second, ask whether
an object without any field would do. Inside `link` the values are then `rest[0]`, if there are any,
and that is the place for the one `as`.

## Stage 2: what an open route does not ask for

`Record<"/teams", 1>` needs a field `/teams`. `Record<string, 1>` needs no field at all, and neither
does a `Record` whose keys are `/teams/${string}`. So a condition can ask whether an object without
fields, `Record<never, 1>`, fits. If it does, the route is open.

## Stage 2: one question for each route

Ask it for each member of a union on its own, with `Route extends unknown ? ... : never` around it.
For a union the answer can be `true | false`, and `true extends Answer` asks whether `true` is in it.
Where one of them is open, let the type of `route` be a text that says what is wrong. It is not the
route, so the call is refused, and the message shows it.
