# Key

## 1

verdict: broken
cue: zero-or-absent
`z.coerce.date()` calls `new Date(value)` before it checks anything, and `new Date(null)` is a real
date: the 1st of January 1970. So every member of the club seems to have left, and everybody gets a
letter.

`.optional()` looks as if somebody had thought about it, but it only lets undefined through, and
JSON has no undefined. What the app sends is null. No error appears anywhere, because the schema
accepts what it made itself. Coercion always answers, so ask what it makes of null and of an empty
text. `z.iso.date().nullable()` says what the app really sends, and refuses the rest.

## 2

verdict: fine
cue: untrusted-text
Somebody will send `{ "street": ..., "city": ..., "role": "admin" }`. The schema has nothing against
it: `safeParse` succeeds, and that looks like the hole. But `z.object` leaves out every key that it
does not know, so `result.data` has two fields, and those two are written.

What matters is the word after `save`. With `save(body)` the check would be the same, and the member
would be an admin. If you prefer to refuse such a request, `z.strictObject` does so. With a client
that is older or newer than the server, that would also refuse people who did nothing wrong.

## 3

verdict: depends
cue: unchecked-outside-data
The open fact: which addresses are in the list? `z.email()` is a pattern for the usual ones. It
refuses some that receive mail every day, such as käthe@example.org or an address at münchen.de. If
the 900 are all of the usual kind, the import is right. If there is one of the others, that member
is lost without a word.

A check for a form may be strict, because somebody sits there and can type another address. In an
import nobody does, and the best proof that an address works is that it gets the letter. Open the
file, run the schema over it and count: five minutes turn "depends" into an answer. For the import
`z.string().includes("@")` would do.

## 4

verdict: broken
cue: zero-or-absent
The schema is right, it takes 0. The next line does not ask "was it valid?" but "is it truthy?", and
0 is not. Whoever lost every game this week reads that 0 is no number from 0 to 20.

`safeParse` returns two things on purpose: `success`, which answers the question, and `data`. A
shortcut over `data` works for objects, where every valid value is truthy, and that is why it is
seen so often. It fails for 0, for an empty text and for false. The compiler cannot help, since
after `!won` the type is `number` and that is correct. Write `if (!result.success)`, and the
question of what counts as nothing does not come up.

## 5

verdict: fine
cue: shared-mutation
One `[]` in the schema and a `push` later on: it looks as if every Sunday would add one more
"cleaning" to the same list. With a constant of your own it would. zod 4 makes a new list for each
`parse`, so each booking starts with an empty one.

It is good to have doubted it, and a test of three lines settles it. The copy goes one level deep:
with `.default({ items: [] })` the object is new and the list in it is shared, and then the doubt is
right. A function, `.default(() => [])`, is safe in every case and takes nothing for granted. For a
list that others get to see, `[...hire.extras, "cleaning"]` leaves the question out altogether.

## 6

verdict: broken
cue: unchecked-outside-data
"Optional" in a conversation means "you need not fill it in". In zod it means one thing only: the
value may be undefined. The app sends null, which is a value, so the schema wants a text there and
refuses the member.

It is a mistake that hides well. A test written by hand leaves the field out, which is the natural
way to say "no phone" in code, and passes. The first person without a phone does not. So take the
example for a test from the real sender. `.nullable()` allows null, `.nullish()` allows both. If the
rest of your program wants only undefined, add `.transform((phone) => phone ?? undefined)`, and the
two words for "nothing" end at the door.

## 7

verdict: depends
cue: untrusted-text
The open fact: does the other team's page cut the spaces off too? If it does, "tiger7 " and "tiger7"
are the same word on both sides, and the children get in. If it compares what was typed, a child who
ends the word with a space at both times is turned away, with the very word that was stored a week
before.

A step that changes a value belongs in every place where the value comes in, or in none. That goes
for `trim`, for lower case letters and for the two ways to write an é. With a name in a list the
difference is only ugly. With something that is compared exactly, it locks people out. One function
used by both pages would settle it.

## 8

verdict: broken
cue: swallowed-error
`.catch` turns "I do not know this word" into a known word, and nobody hears of it. Here that word
is "active", the one that costs money. The honorary members get a bill, and so does a member whose
record has no status at all.

The wish behind it is sound: one new word should not stop the run for everybody. Then look at what
the fallback does. A fallback that shows a grey icon is harmless; one that charges, deletes or sends
is not. Keep the raw word and handle "unknown" as a case of its own: do not charge, and put the name
on a list for the office. If "paused" were the fallback, nobody would be charged by mistake, but it
would still be silent.

## 9

verdict: fine
cue: swallowed-error
No `safeParse`, no `try`, and the fee could be missing or a text. In a request that would be a crash
for a typing error. Here there is nobody to answer: the file is ours, and without fees the program
has no work to do.

`parse` throws, nothing catches it, and Node ends with a code other than 0. The terminal shows the
ZodError, which names the field and what was expected there. That is what the text asks for. A `try`
with a friendly "could not start" would hide the only useful line. The same goes for a file that is
no JSON: `JSON.parse` throws too. For fees that the staff edit in a form, while members use the
page, the answer would be another one.
