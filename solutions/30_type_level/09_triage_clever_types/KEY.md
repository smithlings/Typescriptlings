# Key

## 1

verdict: broken
cue: unchecked-outside-data
For the forms the type works: a row without an id does not compile. But `JSON.parse` returns
`any`, and `any` gets through every condition. The compiler does not say "I do not know", it
says nothing. So the rows of the night file, the ones nobody has looked at, are the ones that
are not checked.

A row without an id is stored under undefined, and the next one takes its place. With `const
rows: unknown[] =` the call stops compiling, and you see that a check is missing there. `Row
extends { id: string }` on the type parameter would say the same as `WithId` with one type less,
and it would have the same hole.

## 2

verdict: fine
cue: loose-type
The type says something untrue: no number has a field `kind`. That is on purpose. Nobody can
write such a value by accident, so the only way to one is `visitorId`, and there the check and
the one cast stand next to each other. At run time it stays an ordinary number.

Is it worth its price? It is three lines, and the text tells of a mistake that it stops. A seat
number passed through `visitorId` would still be accepted, since the function sees only a
number. The type guards the way from there to `refund`, and that is where the mistake happened.

## 3

verdict: broken
cue: shared-mutation
`Draft` does what it says: it takes `readonly` off the type. But `readonly` was only a note for
the compiler, and removing the note makes no second object. `draftOf` returns the prices
themselves, and the page shows the new price of the chair at once.

There is no cast to warn you, because TypeScript lets a readonly object go where a writable one
is wanted. When a type has a name such as Draft, Copy or Frozen, look for the line that does it
at run time. Here it would be `return { ...value }`, and for nested prices `structuredClone`.

## 4

verdict: fine
cue: loose-type
It is the longest type on this page, and it keeps its promise. For each event there is one name
and one function that gets the data of that event. A fourth event makes `screen` stop compiling
until it has its function, and an `onEntre` is refused.

Would three lines by hand do as well? Today yes, and they would be easier to read. The first new
event would show the difference: by hand nobody is reminded of `Handlers`. If you find yourself
writing "too clever" here, write down what goes wrong. If nothing does, it is a remark and not a
fault.

## 5

verdict: broken
cue: loose-type
A type with a condition goes through a union piece by piece. `Answers<string | number>` is
`string[] | number[]`: a list of texts or a list of numbers. The two calls in the code happen to
be of these kinds. The first field with 4 and "more than 10" does not compile, and that is the
field the function was written for.

You find it by putting the real type in and writing down the result, instead of reading `T[]`
and nodding. The repair is to leave the condition out: `(string | number)[]`. What should be
allowed can be said without `extends ... ?`, so there was no question to ask.

## 6

verdict: broken
cue: unchecked-outside-data
The type compares two files in the repository, and it does that well: rename a field, and the page
stops compiling. It knows nothing about what is running. The page in the hall was loaded before the
release, so the old page asks the new server. If `lessons` has a new name, `answer.lessons` is
undefined and the page throws. If `free` has one, the screen shows NaN.

`json()` returns `unknown`, and the `as Answer` turns that into a claim. Check the answer there and
load the page again if it does not fit, or keep the old fields for a while. If every visitor loaded
the page anew, the type would nearly be enough.

## 7

verdict: fine
cue: loose-type
"#zebra" compiles, and so does "#" alone. A type that counts six digits from 0 to f is possible,
and it would be a page of code, with messages nobody understands. The text asks for something
else: nobody should forget the "#" again. One line does that, and the message names it.

A value that goes into HTML has to come from somewhere safe. Here all of them are written by
colleagues, in the code. If visitors could choose colours, `#${string}` would let `#"><script>`
in, and then a check at run time would be needed, whatever the type says.

## 8

verdict: depends
cue: unchecked-outside-data
The open fact: what kind of column is `shelf`? The names come out of the SQL, and they are
right. That every value is a text is only claimed, in the word `string`, and the cast in `rows`
makes it official. If the shelves are "a12", it works. If they are numbers, or a new book has
none yet, `toUpperCase` throws.

Look into the table definition. This is how a type that knows a lot becomes dangerous: it is so
right about the names that nobody asks about the values. `Record<Names<List>, unknown>` would
keep the names and make each reader look at the value.
