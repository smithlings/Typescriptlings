# Triage: the museum shop

Eight pieces of code from the shop of a museum. Most of them have a small generic helper and the
place where it is used. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. Thirty days to return it

The staff write the settings of the shop by hand into a JSON file. Now and then somebody writes "30"
with quotes. A setting of the wrong kind has to stop the program with a message, because nobody
looks at the numbers later. `bought` is the number of a day.

```ts
function setting<T>(file: string, name: string): T {
	const all = JSON.parse(file);
	if (!(name in all)) throw new Error(`the settings have no ${name}`);
	return all[name];
}

function lastDayToReturn(file: string, bought: number): number {
	return bought + setting<number>(file, "returnDays");
}
```

Verdict: broken
Why: T is a wish of the caller, and nothing looks at the value
Sure: 90%

## 2. Which rooms are open

The museum has three rooms with a till, and a screen shows which of them are open at a given hour. A
result with any other name than these three would leave a blank line on the screen.

```ts
const OPENS = { shop: 9, cafe: 10, archive: 13 };

function namesOf<T extends object>(table: T): (keyof T)[] {
	return Object.keys(table) as (keyof T)[];
}

function openAt(hour: number): (keyof typeof OPENS)[] {
	return namesOf(OPENS).filter((room) => OPENS[room] <= hour);
}
```

Verdict: fine
Why: the table is written right there, so it has these three keys and no others
Sure: 75%

## 3. A label for each branch

The museum has four branches, and each one prints labels for its goods. A branch can set the width
or the size of the letters itself. For everything that it does not set, it gets the value from
`standard`. The function receives what the office's form for branches hands over.

```ts
interface Label {
	widthMm: number;
	letters: number;
}

const standard: Label = { widthMm: 40, letters: 12 };

function withDefaults<T extends object>(defaults: T, own: Partial<T>): T {
	return { ...defaults, ...own };
}

function labelFor(own: Partial<Label>): Label {
	return withDefaults(standard, own);
}
```

Verdict: depends
Why: whether the form leaves an empty field out or hands it over as undefined
Sure: 70%

## 4. Asking the supplier

A supplier answers questions about prices, and each question costs the shop two cents. So the price
of an article in a size is asked for once a day, and after that the answer is remembered. The
program starts anew every morning. A `Promise` stands for an answer that comes later. The page of
an article calls `price` with the text from the address of the page.

```ts
function remember<K, V>(ask: (key: K) => Promise<V>): (key: K) => Promise<V> {
	const answers = new Map<K, Promise<V>>();
	return (key) => {
		const known = answers.get(key);
		if (known !== undefined) return known;
		const answer = ask(key);
		answers.set(key, answer);
		return answer;
	};
}

function shopPrices(askSupplier: (item: { article: string; size: string }) => Promise<number>) {
	const known = remember(askSupplier);
	return { price: (article: string, size: string) => known({ article, size }) };
}
```

Verdict: broken
Why: every call makes a new object, and a Map finds an object only by identity
Sure: 80%

## 5. The next tour

A screen at the entrance shows the next guided tour. `tours` is the plan of the day, and other
screens show the same list. All times look like "09:30", with two digits for the hour. If two tours
start at the same time, it does not matter which of them is shown. After the last tour the screen
shows a text of its own for undefined.

```ts
interface Tour {
	name: string;
	startsAt: string;
}

function nextOf<T extends { startsAt: string }>(plan: readonly T[], now: string): T | undefined {
	return plan.filter((item) => item.startsAt > now).sort((a, b) => (a.startsAt < b.startsAt ? -1 : 1))[0];
}

function nextTour(tours: readonly Tour[], now: string): Tour | undefined {
	return nextOf(tours, now);
}
```

Verdict: fine
Why: filter makes a new list, and times with two digits sort like text
Sure: 80%

## 6. What was sold today

The office adds up columns of the day's sales. `total` promises that it can only be called with a
column of numbers. The colleague who writes the reports is new, and picks the columns from what the
editor offers.

```ts
interface Sale {
	article: string;
	size: string;
	pieces: number;
	cents: number;
}

function total<T extends Record<keyof T, any>>(rows: readonly T[], column: keyof T): number {
	let sum = 0;
	for (const row of rows) sum += row[column];
	return sum;
}

function report(sales: readonly Sale[], column: keyof Sale): string {
	return `${column}: ${total(sales, column)}`;
}
```

Verdict: broken
Why: keyof T offers every column, and any hides that some are text
Sure: 85%

## 7. A line in the diary

The till writes a diary into a text file, one line for each event. There are fourteen calls of
`note`. The value is always a number of cents or a short text such as "opened", and the file is read
by people.

```ts
function note<T>(time: string, what: string, value: T): string {
	return `${time}  ${what}: ${value}`;
}

const opened = note("09:02", "till", "opened");
const sold = note("09:14", "sold", 1_995);
```

Verdict: fine
Why: T does nothing here, but the line comes out as promised
Sure: 75%

## 8. What hangs in which room

A page shows the works in one room. The plan of the house has twelve rooms, and visitors can choose
each of them. One or two are being painted at any time, and their works are in the cellar, with the
room "cellar". For such a room the page says "Nothing here at the moment".

```ts
interface Work {
	title: string;
	room: string;
}

function groupBy<T>(items: readonly T[], key: (item: T) => string): Record<string, T[]> {
	const groups: Record<string, T[]> = {};
	for (const item of items) (groups[key(item)] ??= []).push(item);
	return groups;
}

function roomText(works: readonly Work[], room: string): string {
	const here = groupBy(works, (work) => work.room)[room]!;
	return here.length === 0 ? "Nothing here at the moment" : here.map((work) => work.title).join(", ");
}
```

Verdict: broken
Why: a room without works has no group at all, and the ! hides that
Sure: 90%

## Next time
