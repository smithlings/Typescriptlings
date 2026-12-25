Hints for this exercise, from far to near. Take one at a time.

## Stage 1: the way to a field

Print `result.error.issues` for a form with two mistakes in it. Everything that the page wants to know is
in each issue. The message for a value of the wrong type goes into the first call, as in `z.string("...")`.

## Stage 2: empty is not absent

An empty field arrives as "" or null. `.optional()` is about a field that did not arrive. For a field that may be
null or not there at all, zod has `.nullish()`.

## Stage 2: where a rule lives

A rule over two fields can sit on the line or on the whole invoice. zod does not ask a rule on
an object while a field inside it has the wrong kind of value, such as null for a number. Which of the two
places hides less?

## Stage 3: two states, one form

List the rules for a draft and those for a sent invoice next to each other. One list contains the other.
Begin with the shorter one, and let the second schema add what is missing. `.extend({ ... })` on an
object schema gives a new one, in which the fields that you name are added or replaced. The rule over two fields
belongs only to the sent invoice, so add it after `.extend`.
