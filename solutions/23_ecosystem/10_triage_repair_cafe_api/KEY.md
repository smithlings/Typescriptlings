# Key

## 1

verdict: broken
cue: weak-test
The function gets the schema of each body on both sides and never looks at it. So the test notices a
route that somebody forgot, and says nothing when the server takes 40 letters and the document still
says 80. With a change every month that is the usual case, and the green test makes it worse: people
stop checking by eye.

A document that is typed by hand can be kept true, but then the test has to compare everything that
a reader relies on. Comparing the two schemas with `assert.deepEqual` would be a start. The other
way is to have no second copy. For a document that describes three routes and changes once in two
years, typing it and reading it again is honest work, and no generator is needed.

## 2

verdict: fine
cue: unchecked-outside-data
Typed by hand sounds like a document that will soon be wrong. But what makes documents wrong is a
second copy, and here is none: the server compiles the very schema that everybody gets. Change 40 to
60, and the document and the check have both changed.

This is schema first in the strict sense. The description exists before the code, and people who
write in different languages can agree on it. It works because a schema in OpenAPI 3.1 is JSON
Schema, which TypeBox can compile even if no `Type.Object` made it. In a real document the schema
stands deeper, under `requestBody` and `content`. The price is that you write JSON, with less help
from the editor than `Type.Integer()` gives you.

## 3

verdict: broken
cue: loose-type
The server is right to refuse 14 to 12, and the document is made from the schema that the server
uses. Still the two do not say the same, because the second `if` is a rule outside the schema. JSON
Schema can say a lot about one value and almost nothing about two values compared with each other.

So "generated" means that what the document says is true. It does not mean that the document says
everything. Such a rule needs a sentence in a `description`, where a person can read it, and an
error text that the app can show. Sometimes another shape makes the rule disappear: with `from` and
`hours`, at least 1, nobody can end before the beginning.

## 4

verdict: fine
cue: json-round-trip
The object has a key `helper` with undefined in it, and the schema wants a text or no key. That
looks like a refusal. But what travels is JSON, which has no undefined: `Response.json` leaves the
whole key out, and the app receives `{"item":"toaster"}`.

A schema for an API describes the text on the way, not the object in your program. Often the two
differ more than here. A `Date` arrives as a text, and a `Map` as `{}`. If the repair came from a
database, `helper` would probably be null, and null does travel: then the app would refuse the
answer. So look at what is really sent, once, before you write the schema for it.

## 5

verdict: depends
cue: float-money
The open fact: in what unit does the server send the price? If it is euros, the line is right. If it
is cents, as in many programs, a fuse for 2 euros is shown as "200 euros".

Everything a machine can check is in order. Both sides agree that `price` is a whole number from 1
up, and both units fit that. A schema says what a value looks like and not what it means. The same
goes for a day without a time zone, or for a `status` of "open". The cheapest place for the meaning
is the name: `priceInCents` is in the document, in the types and in every line that uses it. A
`description` helps too, if somebody reads it.

## 6

verdict: broken
cue: breaking-change
The document is true at every moment, and that is no help to a program that was written by
yesterday's. From today it gets a 400 for each signup, until a volunteer has time, which can take
half a year.

A generated document shows a change. It does not make the change harmless. What it gives you is a
way to notice: compare the new document with the last one before the release, and stop if a body has
a new required field. Then there are two gentle ways. Let `phone` be optional for a while and call
the other cafes about it, or offer a second path with the new rule and keep the old one until nobody
calls it.

## 7

verdict: depends
cue: breaking-change
The open fact: does their schema refuse keys that it does not know? With `additionalProperties:
false`, the first answer with `minutes` leads to an error page. Without it, the new field goes
unnoticed, and all is well.

A new field in an answer is usually called harmless, and it is, as long as the readers are not
strict. To be strict is right for a server that gets a body: an unknown key there may be a typing
mistake or an attack. A reader of answers gains nothing from it and breaks at the first addition. So
ask the author, or write into your document that answers can get new fields at any time, before the
first one comes.

## 8

verdict: broken
cue: unchecked-outside-data
It compiles, and that looks like proof. But a type is gone when the program runs, and a `Row` has
everything that an `Entry` needs, so TypeScript allows it where an `Entry` is asked for. Nothing
takes the phone number out, and it is on the website.

The schema of a body does real work, since the server checks each request with it. The schema of an
answer is often only printed. So ask of every generated document: which line uses this schema when
the program runs? Here `rows.map(({ item, place }) => ({ item, place }))` is enough. Some servers,
such as Fastify, write the answer by the schema and drop the rest. Checking the answers in the tests
also finds it, if the schema refuses other keys.

## 9

verdict: fine
cue: unchecked-outside-data
A `format` deserves a second look, because TypeBox accepts every text for a format that it does not
know, and says nothing. But "date" is on the list of JSON Schema, and TypeBox comes with a check for
it. The check knows how long the months are, leap years included.

The text speaks of this server only, and that matters. In JSON Schema a format is a remark at first,
and each program decides whether it checks it. Another cafe's validator may let the 30th of February
through, and then this server answers with a 400. When you use a format for the first time, a test
with one bad value tells you whether anybody checks it.

## 10

verdict: broken
cue: repeated-effect
Body and answer have the right types, and the compiler has nothing to say. But what the program
needs to know here is not in the schemas: may I send this twice? The server adds a second lamp, and
somebody waits for a repair that nobody needs.

A schema describes one request and one answer. It is silent about time: what may be repeated, what
has to come first, what happens after a pause. OpenAPI has room for sentences about this, and a
method can say it as well: a `put` to an address that the client chooses can be repeated, by the
rules of HTTP. Or the client sends a key with each signup, and the server puts the same key into its
list only once.
