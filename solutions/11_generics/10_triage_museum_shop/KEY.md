# Key

## 1

verdict: broken
cue: unchecked-outside-data
Look for `T` among the parameters. It is not there, only in the result, so the compiler has nothing
to work it out from. The caller says `<number>` and is believed. It is a cast that does not look
like one. `JSON.parse` returns `any`, which is why nothing complains inside either.

With "30" in the file, day 100 gives the text "10030", and no message. The check for a missing name
makes the function look careful, but it is a check of the name and not of the value. Let the caller
hand over something that can look at the value: a function that takes `unknown` and returns a number
or throws. Then `T` comes from that function, and it is true.

## 2

verdict: fine
cue: loose-type
A cast is always worth a second look, and `Object.keys` has a reason to say `string[]`: an object
can have more keys than its type knows. So ask where the object comes from. This one is written
three lines above, nobody adds to it, and its type is taken from it. The list of keys and the type
cannot disagree.

The cast is in one place with a name, which is better than one at each use. The same helper would be
a mistake for an object from a request or from a variable with a narrower type. There `namesOf`
could return a name that is not in `keyof T`.

## 3

verdict: depends
cue: zero-or-absent
The open fact: what does the form do with a field that somebody left empty? If it leaves the field
out, the spread keeps the standard value, and all is well. If it hands over `{ widthMm: undefined
}`, the spread copies the undefined over the 40, and the printer gets no width.

The type does not tell the two apart. `Partial<T>` allows a missing field, and in this project also
one that is there and undefined. The compiler option `exactOptionalPropertyTypes` would separate
them. And the result still says `T`, so nobody after this is warned. Without a look at the form,
write the two fields one by one with `??`.

## 4

verdict: broken
cue: repeated-effect
`remember` is right for texts and numbers. Its `K` allows everything, and here it becomes an object.
A `Map` compares objects by identity, and `{ article, size }` makes a new one on each call. Nothing
is ever found, so every visitor costs two cents, and the map gets longer all day.

You see it by asking what `K` is at the call, not by reading `remember`. The result is right every
time, so no test of the prices notices; count the questions instead. Two ways out: build a text as
the key, such as `JSON.stringify([article, size])`, or let `remember` take only `K extends string |
number`, and this call does not compile.

## 5

verdict: fine
cue: shared-mutation
Three things look suspicious, and each has an answer in the text. `sort` changes the list it is
called on, but `filter` has just made that list, and nobody else has it. Times are compared as text,
and that is right as long as "09:30" has its zero. The comparison never returns 0, which can swap
two tours at the same time, and that does not matter here.

An empty result gives `[][0]`, which is undefined, and the type says so. The constraint asks for
`startsAt` and nothing more, so the caller gets a whole `Tour` back. With times such as "9:30" the
first tour of the day would be sorted behind "10:00".

## 6

verdict: broken
cue: loose-type
`keyof T` stops a column that does not exist, and that looks like all one can ask for. But `size`
exists too. The editor offers it, `total(sales, "size")` compiles, and the sum of "38" and "42" is
"03842", under the type `number`.

The `any` in the constraint is what makes it quiet. Without it the line with `+=` would not compile,
and that error was the question "are these all numbers?". The honest constraint names the column:
`<K extends string>(rows: readonly Record<K, number>[], column: K)`. Then `"size"` is refused at the
call, and `row[column]` is a number without any help.

## 7

verdict: fine
cue: loose-type
The type parameter is used once, so it ties nothing together. `value: unknown` would say the same.
That is a remark about taste, and it changes nothing for the people who read the diary: a number or
a text in a template comes out as itself.

The weakness would show with an object, which becomes "[object Object]". The text says that none of
the fourteen calls has one. If you want the compiler to keep it that way, write `string | number`.
That is a good suggestion for a quiet day and no reason to hold anything up. "Could be nicer" and
"does something wrong" are two different answers.

## 8

verdict: broken
cue: silenced-undefined
The line for an empty room is there, and it can never run. A group is made when its first work
arrives, so there are no groups of length 0. A room that is being painted has no group, `here` is
undefined, and `.length` throws.

The project has `noUncheckedIndexedAccess`, so the compiler did ask here, and the `!` told it to be
quiet. When you see a `!`, look for the value that would make it a lie. Here the text names it: one
or two rooms at any time. With `?? []` in place of the `!`, the line for the empty room begins to
work. Without that option the type `Record<string, T[]>` would promise a list for every text in the
world.
