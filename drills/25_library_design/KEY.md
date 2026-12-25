# Key

## 1

verdict: broken
cue: breaking-change
A new member in a union looks like an addition, and additions belong in a minor release. That is
true for values that a package accepts. `statusOf` returns the union, so the shops have to handle
whatever is in it. A shop with a `Record<Status, string>` of three texts no longer compiles, and the
README told them to write it that way.

Someone who passes a `Status` in does not mind a fourth possibility. Someone who gets one back has
written code for three. This is a major version, or a new function next to the old one, and the
notes have to name it. Shops without the compiler have it worse, because their page shows
"undefined" for a returned parcel.

## 2

verdict: fine
cue: breaking-change
A renamed export in a package with a million downloads would be a reason to stop the release. But
this name belongs to a parameter that is passed by position. Callers write `shorten(title, 40)`,
and `s` appears in none of their files. The compiler ignores the names of parameters too when it
compares two function types. Nothing behaves differently, so a patch release is right.

The new name only shows in the editor, where `text` says more than `s`. What counts is whether
callers have to write a name themselves. They do that for exports, for the keys of an options
object and for the fields of a result.

## 3

verdict: broken
cue: check-then-act
Two administrators are left, and both click at the same moment. Both requests read a list with two
names, so both pass the check, and both remove their own row. Now there is none.

This race does not write the same row twice, and that makes it hard to see. Each request removes
exactly what it should. The rule is about all the rows together, and neither request looks at the
result of the other one. The check and the removal have to be one step, for example a transaction
that locks the list of administrators before it reads it.

## 4

verdict: depends
cue: breaking-change
The open fact is whether the shops build a `Parcel` themselves. If they only get
parcels from the package and hand them on, one more field disturbs nobody, and a minor release is
right. If they write `label({ id, town })` with data from their own database, that call no longer
compiles. In plain JavaScript it would print "NaN kg".

A required field helps code that reads the type, and it breaks code that creates the object. This
type does both, so the package alone cannot answer. Look at the examples in the README and at a few
shops that are public. An optional `grams?: number` avoids the question for now, and `label` then
has to handle a parcel without it.

## 5

verdict: fine
cue: shared-mutation
The function pushes into an array that it did not make, and in a library that is usually a bad
surprise. Here it is the agreement. The caller makes the list, passes it in order to have it filled,
and can read in the README what happens to it. What was in the list before stays there.

The signature says the same. The result is `void`, so the change is all that the function gives
back, and the parameter is `string[]` and not `readonly string[]`. Ask who made the array, and
whether they expect the change. A function that returns a new list would be easier to use, but that
is a matter of taste. A `push` into `recipe.steps` would be different, since nobody was told about
it.

## 6

verdict: broken
cue: breaking-change
No type has changed, every call still compiles, and the option was there before. But
everyone who relied on the default now gets another file. The program that reads it looks for
commas, finds none, and takes each line for a single field.

A default is part of the promise, just as a parameter is. Most callers have chosen it by writing
nothing, and nobody can search for that in their code. The compiler is no help
here. The user in Germany can already pass `separator: ";"`, so the README is the right place for
this wish. If the default has to change, that is version 3.0.0, with a line on how to keep the old
one.

## 7

verdict: fine
cue: breaking-change
Two parameters have changed places in an exported function, and in a public function that would
break every call. This one is exported only for its neighbours. With an `exports` map, Node lets
users import the listed paths and nothing else, so `import { pad } from "barcodes/internal/pad.js"`
fails for them today already. `index.ts` does not pass it on either.

The word `export` says that another file may use it, and the map says who outside may. You need
both to judge a change. That users would like to have `pad` changes nothing, since they cannot
have written code that uses it. In real code the map is often missing in older packages. Then
every file is public, whatever its directory is called.

## 8

verdict: depends
cue: breaking-change
The open fact is whether `distance` with four numbers was on the main branch when 1.4.0 came
out. "This spring" may be before that day or after it. If 1.4.0 had it, callers wrote
`distance(52, 13, 48, 11)`, and 1.5.0 breaks them. If it came later, nobody outside has ever seen
the old form, and 1.5.0 brings a new function.

A change can only break what has been released. Until then an exported function is a draft, however
long it has been in the repository. `git show v1.4.0:index.ts`, or a look into the published
package, answers this in a minute. If the old form is in there, an overload that still accepts four
numbers keeps everyone working until 2.0.0.

## 9

verdict: fine
cue: breaking-change
The function throws another class than before, and errors are part of what a package promises. The
new class extends the old one, though, so `err instanceof IbanError` is still true, and that is the
check the README asks for. Even `name` is still "IbanError", because the subclass inherits it.
Callers who want to know more can now ask for `CountryError`. That is an addition, and a minor
release is made for additions.

The message is excluded in the same place, so a new wording is allowed too. In real code such a
sentence is usually missing, and then callers compare messages, because nothing better was on offer.
