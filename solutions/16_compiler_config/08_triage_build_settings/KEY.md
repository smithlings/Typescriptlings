# Key

## 1

verdict: fine
cue: blocked-event-loop
A `*Sync` call in a server is worth a look every time, and the question is when it runs. This
one stands outside every function, so it runs while the module loads. No visitor is connected
yet, and nobody waits. When the file is missing, the server does not start, which is a better
moment to notice it than the first visit.

The path is right too. `import.meta.dirname` is the directory of this source file, whatever the
working directory is. `readFileSync("welcome.html")` would look in `/`. Inside `welcomePage` the
same call would stop all visitors for a moment each time.

## 2

verdict: broken
cue: text-as-number
A line `RETRIES=` does not leave the variable out. It sets it to the empty text. `??` replaces
only `undefined` and `null`, so `""` goes on to `Number`, which makes 0 of it. Every new
installation sends each command once and never again, and nothing says so.

A typing mistake is worse. `RETRIES=3x` gives `NaN`, and `0 <= NaN` is false, so not even the
first command is sent. Everything in the environment is text or missing. Read it in one place
when the program starts, decide there what empty means, and refuse what is not a whole number.

## 3

verdict: fine
cue: unchecked-outside-data
`as` on a text from outside is usually a hope. Here the line above has just compared the text
with every value that a `Dome` can have, so the cast says something that is known. The compiler
cannot see it, because `includes` tells it nothing about the type of `text`.

The rest is the usual replacement for an `enum`: one object for the program, and one type of the
same name for the compiler. Nothing has to be generated, so Node can remove the types and run
what is left. Because the check goes through the object, a third dome needs one new entry, and
check and type both know it.

## 4

verdict: depends
cue: breaking-change
The fact that flips it is whether a file outside `old/` imports one inside it. If none does,
both runs pass, and the new code is checked as strictly as before. If one does, the first run
fails with the errors of that file, and the version of that week does not go out.

`exclude` sounds like "never look there", but it only says which files `tsc` starts with. From
these it follows every import, and what it reaches is checked with the settings of this run. So
a folder with looser rules works only when the strict side does not import from it. In real
code, search for `old/` in the import lines before you split a config. The date in the promise
is worth something too: a loose folder without one tends to stay.

## 5

verdict: broken
cue: silenced-undefined
Between two shows the filter finds nothing, `running[0]` is `undefined`, and reading its `title`
throws a TypeError. The sign needs an empty text there, and it gets an error several times a
day.

The option had asked exactly this question: what if there is no first one? Turning it off does
not answer the question. It takes it back, here and in 59 other places. `running[0]?.title ??
""` is as short and right. When an option brings too many errors at once, leave it on and mark
the places one by one, so that each new line is still checked.

## 6

verdict: fine
cue: loose-type
The name sounds as if libraries were no longer checked at all. What it skips are the errors
inside `.d.ts` files. The types in them are still read, so a call with a wrong argument in your
own code is an error like before.

It has a price, because nobody hears of those errors any more. A type that names something which
does not exist counts as `any`, with or without the option, so calls that use it are not
checked, and now nothing tells you. The option also covers `.d.ts` files that you write
yourself, so keep your own types in `.ts` files. Most projects have it on, this repo too,
because errors in other people's files are nothing you can act on.

## 7

verdict: broken
cue: weak-test
`target` says which JavaScript `tsc` writes. Here it writes none: `noEmit` is on, and the server
sends `clock.js` as it lies in the folder. The tablet gets the same text as before, with `??=` in it.

The two green results say nothing about that. Node 26 knows `??=`, so tests that run there cannot
fail for this reason. The type check accepts `??=` for every `target`, because it expects
`tsc` to rewrite it.

Either write the line without the new operator, or let `tsc` write the file into another
folder and send that one. Then `target` does its work, but only for syntax. A function that the old
browser does not have, such as `replaceAll`, is not added.

## 8

verdict: depends
cue: silenced-undefined
The fact that flips it is what the start script does when `DATABASE_FILE` is missing or empty. If
it stops there, the practice file is only ever used on laptops. If it goes on, one forgotten line
is enough: SQLite creates an empty `practice.sqlite`, the table is made, and tickets are sold
into it without a single error.

A line `DATABASE_FILE=` is worse. It sets the variable to the empty text, `??` lets that through, and
SQLite takes an empty name for a database that is only temporary. The tickets are gone when the
program stops, and no file is left to look into. So a script that asks only whether the variable
exists is not enough.

A default is good where every value would do, such as a port on a laptop. For something that has
to be there, it turns a clear message at the start into a quiet mistake. In real code read the
script. If it does not check, take the default out of the program and
put `DATABASE_FILE=practice.sqlite` into the `.env` file of the laptops.
