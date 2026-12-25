# Triage: the weather station

Nine pieces from the programs of a weather service. They use only what comes with Node 26: files, streams, SQLite,
`Intl`. The text above each one says what it has to do and what surrounds it. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run anything. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the
runner explains that case before you go on to the next.

## 1. After the restart

The station keeps its warnings in a file, so that they survive a restart. The page shows the warnings from the last
24 hours, and `since` is the moment 24 hours ago.

```ts
interface Warning {
	at: Date;
	text: string;
}

async function save(path: string, warnings: Warning[]): Promise<void> {
	await writeFile(path, JSON.stringify(warnings));
}

async function warningsSince(path: string, since: Date): Promise<Warning[]> {
	const warnings = JSON.parse(await readFile(path, "utf8")) as Warning[];
	return warnings.filter((warning) => warning.at > since);
}
```

Verdict: broken
Why: after JSON `at` is a text, and a text compared with a Date is always false
Sure: 90%

## 2. The list of stations

The server needs the names of the 60 stations for almost every page. They are in a small file that changes
only with a new version of the program. Without this file, the server must not start. The `id` comes from our
own table of readings.

```ts
const stations: Record<string, string> = JSON.parse(readFileSync(process.env.STATIONS!, "utf8"));

function stationName(id: string): string {
	return stations[id] ?? `station ${id}`;
}
```

Verdict: fine
Why: it reads once, before anybody is connected, and a missing file stops the start
Sure: 90%

## 3. Which stations need a visit?

Every station gets a visit once a year. The table `visits` has one row for each trip of the technician, with the
number of the station. For a trip to the store, `station` is empty (NULL). The list has to show every station that
had no visit this year. The query in brackets gives a list, and `NOT IN`
asks for an `id` that is not in it.

```ts
function toVisit(db: DatabaseSync, year: number) {
	const query = "SELECT id, name FROM stations WHERE id NOT IN (SELECT station FROM visits WHERE year = ?)";
	return db.prepare(query).all(year);
}
```

Verdict: broken
Why: after the first trip to the store the inner list contains NULL, and then NOT IN is never true
Sure: 90%

## 4. A day as a download

Anybody can download the readings of one day. There is a file for each day. `day` comes from the address and
was checked: it is a real date. The server has to keep running, whatever people ask for. `createReadStream` gives
the file as a stream, and `pipe` passes its pieces on to `res`, the answer to the visitor.

```ts
function download(folder: string, day: string, res: ServerResponse): void {
	res.setHeader("Content-Type", "text/csv");
	createReadStream(`${folder}/${day}.csv`).pipe(res);
}
```

Verdict: broken
Why: for a day without a file the stream has an error that nobody handles, and that ends the process
Sure: 90%

## 5. A corrected copy

The sensors on the hill show too much. The page shows corrected values, and the readings themselves must stay as they
came in, because the weather service gets them later. A reading holds only numbers, texts and lists of these.

```ts
interface Reading {
	station: string;
	at: string;
	celsius: number[];
}

function calibrated(reading: Reading, offset: number): Reading {
	const copy = structuredClone(reading);
	for (let i = 0; i < copy.celsius.length; i++) copy.celsius[i]! -= offset;
	return copy;
}
```

Verdict: fine
Why: structuredClone copies the inner list too, so only the copy is changed
Sure: 90%

## 6. The newest line

All stations write into one file for the year. It begins empty on 1 January and grows by 5 MB a day.
A screen in the entrance hall asks for the newest line every two seconds, the whole year. The process also answers all other
visitors, and they should not notice the screen.

```ts
async function newestLine(path: string): Promise<string | undefined> {
	const text = await readFile(path, "utf8");
	return text.trimEnd().split("\n").at(-1);
}
```

Verdict: broken
Why: it reads and splits the whole file for one line, and in spring the file is too big for one string
Sure: 90%

## 7. The mean of a day

When a sensor is frozen, the station saves the reading with NULL as its temperature. The page shows the mean of the
values that were really measured. For a day without any, it shows a dash.

```ts
function meanOfDay(db: DatabaseSync, day: string): string {
	const row = db.prepare("SELECT AVG(celsius) AS mean FROM readings WHERE day = ?").get(day);
	const mean = row?.mean;
	return typeof mean === "number" ? mean.toFixed(1) : "-";
}
```

Verdict: fine
Why: AVG leaves NULL out of the sum and out of the count, and gives NULL when nothing is left
Sure: 90%

## 8. Degrees in the report

The report for German newspapers is made every morning by a program on a server whose own language is English. The
newspapers print the text as it is, and they need `4,5 °C` with a comma. On the laptop of the author,
`REPORT_LANGUAGE` is `de-DE`.

```ts
function degrees(celsius: number): string {
	const language = process.env.REPORT_LANGUAGE!;
	const text = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(celsius);
	return `${text} °C`;
}
```

Verdict: depends
Why: if REPORT_LANGUAGE is not set on the server, Intl takes the language of the machine
Sure: 90%

## 9. Never half a file

Every ten minutes the server writes the forecast for the website. Another program may read the file at any moment, and it
must never see half a forecast. Only one process calls `publish`, one call at a time. `tmpdir()` gives the folder that
the system has for temporary files.

```ts
async function publish(target: string, forecast: string): Promise<void> {
	const draft = join(tmpdir(), "forecast.json");
	await writeFile(draft, forecast);
	await rename(draft, target);
}
```

Verdict: depends
Why: rename only works inside one file system, and /tmp is often another one than the target
Sure: 90%

## Next time
