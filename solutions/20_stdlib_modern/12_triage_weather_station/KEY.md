# Key

## 1

verdict: broken
cue: json-round-trip
JSON has no dates. `save` writes `"2026-01-07T21:40:00.000Z"`, and `JSON.parse` gives this text back. The
type says `Date`, because `as` believes everything.

For `>`, JavaScript turns both sides into numbers here. The text becomes `NaN`, and every comparison with `NaN` is
false. So the list is empty, always, and an empty list of warnings looks like good weather. Had the code called
`warning.at.getTime()`, it would have crashed on the first day, and that would have been better.

The repair is one line where the file is read: `at: new Date(warning.at)`. A test with an array in memory does not
find this. It has to go through the file.

## 2

verdict: fine
cue: blocked-event-loop
`readFileSync` in a server is worth a stop, because nobody gets an answer while it works. So ask how often it runs and who
is waiting. This line stands at the top of the file. It runs once, when the program starts, and there is no visitor
yet.

It is even the better choice here. If the file is missing or damaged, the line throws and the server does not start,
as was asked. With a promise that somebody has to wait for, the first page could come too early. The same line inside
`stationName` would read the file for each name on each page.

## 3

verdict: broken
cue: null-in-sql
The query reads like the sentence above it, and it is right until the first trip to the store. From then on the inner
list has a NULL in it. SQL reads NULL as "unknown". Is station 5 not in the list (1, 3, unknown)? The unknown one could be 5,
so the answer is unknown too, and `WHERE` keeps only rows for which it is true. The list is empty for the rest
of the year, and it looks as if all the work were done.

`NOT EXISTS (SELECT 1 FROM visits WHERE station = stations.id AND year = ?)` asks about one row at a time and has no such
trouble. `AND station IS NOT NULL` in the inner query also helps. `IN` without `NOT` still finds what is really in the
list. So when you see `NOT IN` with a query behind it, ask whether that column can be NULL.

## 4

verdict: broken
cue: swallowed-error
A real date is not yet a day with a file. Ask for tomorrow: `createReadStream` opens the file later, so nothing is thrown in this
function. The stream emits `error` instead. If nobody listens, Node ends the whole process, and all other visitors lose their
connection too.

`pipe` passes on the data and not the errors. `pipeline` from `node:stream/promises` gives you one promise for everything, and it
also closes the file when the visitor goes away in the middle. A `try` around these two lines would catch nothing. Here the best
place for a 404 is before the first byte: open the file with `open` from `node:fs/promises`, and stream from it when
that worked.

## 5

verdict: fine
cue: shared-mutation
A function that writes into a list deserves a look: does the list belong to it? With `{ ...reading }` it would not. The new object
would hold the same `celsius` list, and the weather service would get corrected values.

`structuredClone` copies everything inside as well, so the loop changes a list that nobody else has. It cannot copy
functions, and an object of a class comes back without its methods. A reading has neither. `{ ...reading, celsius:
reading.celsius.map((value) => value - offset) }` does the same and is shorter, but that is a matter of taste.

## 6

verdict: broken
cue: blocked-event-loop
The `await` looks polite, and reading does happen elsewhere. But turning the bytes into text and splitting it are done by this
process, and nobody gets an answer in the meantime. On our small
machine 20 MB kept it busy for about 0.1 seconds. In March the file has 400 MB, so that is two seconds of work, and the
screen asks every two seconds.

In the middle of April it stops completely. A string in Node can have about 536 million characters, and `readFile` then
rejects with `ERR_STRING_TOO_LONG`. A test with ten lines shows nothing of all this, so ask how large the file is on the
last day. The repair: open the file, look at its size, and read only the last few kilobytes. Or keep the newest line in
memory when it is written.

## 7

verdict: fine
cue: null-in-sql
After the visits you may be afraid of every NULL. Here SQL does what the page needs. `AVG` leaves out rows without a
value, and it does not count them either: 4, NULL and 6 have the mean 5. `SUM(celsius) / COUNT(*)` would divide by three.

For a day without values, `AVG` gives NULL, and so does a day without rows. The check with `typeof` covers both, and a mean of 0
degrees is still shown as 0.0. With `mean ? … : "-"`, a day at the freezing point would be lost.

## 8

verdict: depends
cue: silenced-undefined
The fact that flips it is whether `REPORT_LANGUAGE` is set on the server. With `de-DE` all is well. Without it, `language`
is `undefined`, and the `!` tells the compiler that this cannot be. `Intl` does not complain either: it takes `undefined` as
"the language of this machine". The server speaks English, so the newspapers print `4.5 °C`.

Most functions crash when they get `undefined` for a text, and then you know. Here a missing setting gives a
sentence that looks right. In real code, look at the service file or the container image, and then take the
question away: the report is for German readers, always, so write `"de-DE"`. If it has to be a setting, check it when the
program starts.

## 9

verdict: depends
cue: half-done-write
The fact that flips it is whether the folder for temporary files and the target are on the same file system. If they are, `rename`
puts the finished file in place in one step, and a reader sees the old forecast or the new one. If they are not, `rename`
fails with `EXDEV`, and the website keeps its old forecast.

On a laptop both are often on one disk. On a server `/tmp` is often in memory, and in a container the target is often a volume of its
own. `df /tmp /srv/website` shows it. You do not have to find out: write the draft next to the target, as in
`${target}.draft`, and it is right everywhere. The fixed name is no problem here, because there is only one writer.
