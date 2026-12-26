# Key

## 1

verdict: broken
cue: text-as-number
`parseFloat` reads as far as it understands and drops the rest without a word. "4,5" becomes 4,
and a cat of four and a half kilos gets the dose for four. Nobody is asked again, because 4
is a valid weight.

The check below looks careful, but it sees only what `parseFloat` has left over. So ask
what the function does with text it understands in part. `Number("4,5")` gives NaN, and
then the form would ask again, which is safe if not friendly. If a pattern had already
checked the text, `parseFloat` would be fine. In real code this turns up with
"1,250.00" from a spreadsheet, which becomes 1.

## 2

verdict: fine
cue: json-round-trip
`JSON.parse` turns every number into a JavaScript number, and those are exact for whole numbers
up to 9,007,199,254,740,991. That one has 16 digits, so a number with 15 always fits, and
`String` writes it without an exponent.

A long id in JSON deserves suspicion. With 17 or more digits, as in the ids of many chat
services, the last ones change on the way in, and no error tells you. Count the digits
before you worry. A first digit of 0 would be another problem, because JSON does not
allow it in a number. Real services send such ids as text, which is the better choice
here too, since nobody ever adds two chip numbers.

## 3

verdict: depends
cue: unchecked-outside-data
The fact that flips it is whether the script converts the old rows. If every row gets a list
of reminders first, the `as` tells the truth. If not, `reminders` is undefined for every
owner who was there yesterday, and reading `length` throws.

"We wrote it ourselves" is a good reason to trust data, and here it is not quite enough,
because "we" includes last year's program. The type describes what is stored from
tonight on. In real code
the bug misses every test with fresh data and shows up on the first morning, for
the oldest customers.

## 4

verdict: broken
cue: json-round-trip
`JSON.stringify` writes the properties of an object, and the entries of a Map are not
properties. The file says `"kilos": {}`, and the day shift finds a ward without a single
weight.

Nothing warns you: no exception, no compiler error, and the file looks tidy. The cue is a
type in the object that JSON has no word for. Dates turn into text, `undefined`
disappears, and Map and Set come out empty. If `kilos` were a plain object, this
would be right, and `Object.fromEntries(ward.kilos)` makes one. In real code this hides in
a cache or a log, and is noticed when somebody needs the data that was never written.

## 5

verdict: broken
cue: unchecked-outside-data
`value is Animal` is a promise that you make to the compiler, and it does not check whether the
function keeps it. This one looks at `name` only. For an animal without a weight,
`kilos` is undefined, the division gives NaN, and the page prints "NaN tablets".

It looks better than a plain `as`: the data starts as unknown, and there is a guard. So
compare the guard with the interface, field by field. Everything that is in the type and
not in the function is a hope. If every clinic had to send the weight, and that had been
checked before, this would do. In real code the guard was right once, and then somebody
added a field to the interface.

## 6

verdict: fine
cue: silenced-undefined
After the `if`, the map has a list for this owner, either from before or since a moment ago.
The key is the same text in all three places and nothing runs in between, so `get` finds
the list.

The compiler does not connect `has` and `set` with a later `get`, and the `!` fills that
gap. This is what the operator is for: you can point at the line that makes it true. If the
key were worked out twice, or if there were an await between the two lines and somebody
cleared the map, it would be a guess. Real code often uses `Map.groupBy` for this, or
keeps the list in a `const`, and then no `!` is needed.

## 7

verdict: broken
cue: zero-or-absent
The vet writes 0, `||` takes that for "nothing there", and the label says the standard amount.
The one animal that must not get the drug gets it.

`||` asks whether a value counts as true, and `??` asks whether it is there. For most
numbers they agree, which is why this survives a quick try with 2 and with null. Look for
the value on the border: may it be 0, and does 0 mean something? Here the text says that
it does. If 0 were impossible, both operators would do the same. In real code the
victims are a discount of 0, a limit of 0, and a volume slider that jumps back to 50%.

## 8

verdict: depends
cue: json-round-trip
`JSON.stringify` leaves out a property that is `undefined`, so the text has no `phone` in it.
The fact that flips it is what the register does with a field that is missing. If the new
text replaces the whole record, the number is gone. If it changes only the fields that it
gets, the old number stays, and nobody learns about it.

Both kinds of service are common, so this has to be looked up and not guessed. JSON has a
word for "no value", which is `null`, and it does arrive. If the clinic had to send only
the name, nothing would be open here. In real code the first kind is usually a PUT request
and the second one a PATCH.

## 9

verdict: fine
cue: unchecked-outside-data
The `as` is true, because the only text in `#steps` was written by `save` a moment ago, from a
`Card`. The field is private, so no other code can put something else there.

`JSON.parse` with an `as` is worth a stop every time. Two questions clear it: who wrote the
text, and does JSON keep everything that was in it? Here it was this class, and text,
ordinary numbers and lists come back as they were. If `Card` got a `Date` for the last visit,
it would come back as a string, and the type would lie. If the steps moved to a file, someone
could edit them. Real code often uses `structuredClone` for this, which keeps
dates as well.
