# Key

## parcels.ts:72

kind: problem
also: 34
cue: breaking-change
A shop that shows "we do not know this parcel" does it with `err.code === "not_found"`. That line
still compiles, because `code` is a `string`, and it is never true again. So nobody gets an
error at night. The customer sees the page for an outage instead, and the shop finds out by phone.

It is the worst of the three, although it changes one word in a line that is not even
exported. What callers rely on is not only names and types. It is also each value that they
compare with. Keep "not_found" until version 2.0. If the type of `code` listed
its values, the compiler would at least have told the shops.

## parcels.ts:13

kind: problem
also: 12
cue: breaking-change
A parameter has become narrower. `new Parcels({ url: "https://..." })` and an address from the
settings were right yesterday and do not compile today. At run time nothing is wrong with
them, because `new URL(path, url)` takes both, so the shops pay for a change that they do not need.

The aim is good and can be had without the break: keep `string | URL` and call `new URL(url)` in the
constructor. A typing error then shows at the start for everybody. What a library takes may get
wider in a minor version, never narrower.

## parcels.ts:28

kind: problem
also: 27
cue: breaking-change
A field that callers have to pass is new and not optional. Each of the 300 shops has a call of `send`
that does not compile until somebody adds `contents`, and the description says that parcels inside the
country do not need it. So most of them would have to write something that nobody reads.

With `contents?: string` old calls stay right, and shops that send abroad can start to fill it
in. If the service refused every parcel without it, old calls would fail anyway, and
then a required field in version 2.0 would be the honest way to say so.

## parcels.ts:55

kind: fine
cue: breaking-change
The type of a parameter has changed, as with `url`, but in the other direction. `readonly string[]`
takes every array that `string[]` took and also the ones that may not be changed. No call
breaks, and shops that keep their ids in a readonly array no longer need a copy.

`readonly` looks like a restriction, and it is one, for the function: it promises not to
change the array. For the callers it is an offer. If the same word were added to the
array that `find` returns, a shop that sorts the result in place would no longer compile.

## parcels.ts:64

kind: fine
also: 63, 65
cue: breaking-change
The result has become narrower, and that is the direction in which results may change. A shop that
handles undefined still compiles, and that branch is now never used. Shops
that start today can leave it out.

The type is only as good as the promise behind it, so look for a reason. The description
gives one: since May the service answers for every country. Without that sentence,
`z.number()` would turn "nobody knows" into an exception, and this line would be a fourth problem.

## parcels.ts:7

kind: fine
also: 6
cue: breaking-change
This field is in what the library gives back, and nobody has to pass it. Code that reads `id` and `status` goes on
as before, and it can ignore the new field. Compare it with `contents`, which is new as well: there the shops
have to act, here they may.

That it is optional is right for another reason, because a parcel on its way has no such date.
A new field in a result could be required and would still break no shop that only reads it.

## parcels.ts:73

kind: style
This line is not part of the change. A code of its own for a wrong key, or the status as a field, would help
the shops, and it can come in any later version without breaking anybody. It has nothing to do with the question of
this review, which is whether 300 shops can take the version at night. Write it down for the next one.

## parcels.test.ts:24

kind: extra
also: 13, 5
cue: weak-test
Three old tests had to be changed so that they pass again, and each of them stands for a problem in this release.
The tests of a library are its first callers. When a new version makes you edit an old
test, the shops will have to edit the same line, and nobody has told them.

That is why "the tests are green" says so little here. A good habit is to run the old test file
against the new code before you choose the number. In a real pull request these edits are often hidden
between new tests, so look at the removed lines first.
