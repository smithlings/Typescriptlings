Hints for this exercise, from far to near. Take one at a time.

## Write the target first

Put the example from PORTAL.md next to the interface `Booking` and draw a line from each
field to where its value comes from. One field of `Booking` has no line, and that is right.

## Build a new object

Name each field that goes out. An object made with `...booking` also carries what you did
not think of. Next year it carries what does not exist yet. `JSON.stringify` takes anything, and an
iterator of a `Map` goes out as `{}` without a word. So write down a type for the body, from
PORTAL.md, and give it to the object before it becomes text.

## Four values change their form

A `Map` becomes `{}` in JSON, so turn it into a list first: `[...map]` gives one
`[key, value]` for each entry. Cents become euros with a fixed number of digits, and
`x.toFixed(2)` writes two. A `Date` in JSON is the time in UTC, and at the campsite it can be the
next day already. The header shows how to look at a clock in another place.

## Say nothing, or say null

What does `JSON.stringify` do with a field that is undefined, and what with one that is
null? Compare that with what PORTAL.md says about `note`. Whoever puts a `??` there loses
one of the two.
