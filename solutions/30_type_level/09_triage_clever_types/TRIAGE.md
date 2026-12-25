# Triage: clever types

Eight types from a code review, each with the code that uses it. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

A type is not broken because it is hard to read, and not fine because it is short. Give yourself
about a minute each and do not run the code. Write the verdict, then why, then how sure you are,
from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner explains that
case before you go on to the next.

## 1. Only rows with an id

A furniture maker stores orders. `save` may only get a row that has an id with text in it, and
the type is there so that a wrong row is noticed before it is stored. Most rows come from forms
in the program. The rest come from a file of another program, which is read at night.

```ts
type WithId<Row> = Row extends { id: string } ? Row : never;

const stored = new Map<string, unknown>();

function save<Row>(row: WithId<Row>): void {
	stored.set((row as { id: string }).id, row);
}

function saveFile(file: string): number {
	const rows = JSON.parse(file);
	for (const row of rows) save(row);
	return rows.length;
}
```

Verdict: broken
Why: JSON.parse gives any, and any passes the condition, so the rows of the file are not checked
Sure: 90%

## 2. Two kinds of number

A theatre numbers its seats and its visitors, both from 1. Last year a seat was refunded instead
of a visitor. Now `refund` takes only the number of a visitor. All numbers of visitors come out
of `visitorId`.

```ts
type VisitorId = number & { readonly kind: "visitor" };

function visitorId(value: unknown): VisitorId {
	if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new Error("no number of a visitor");
	return value as VisitorId;
}

const refunded: number[] = [];

function refund(visitor: VisitorId): void {
	refunded.push(visitor);
}
```

Verdict: fine
Why: the check and the only cast are in one place, and a plain number is refused
Sure: 90%

## 3. A draft of the prices

The shop shows `prices` on its pages. In the office somebody can try out other prices on a draft
and look at the sum, and until the draft is approved the pages show the old ones. In a type,
`-readonly` takes the word `readonly` off each field.

```ts
type Draft<T> = { -readonly [Key in keyof T]: T[Key] };

const prices: { readonly chair: number; readonly table: number } = { chair: 90, table: 400 };

function draftOf<T extends object>(value: T): Draft<T> {
	return value;
}

function tryOut(chair: number): number {
	const draft = draftOf(prices);
	draft.chair = chair;
	return draft.chair + draft.table;
}
```

Verdict: broken
Why: the type takes readonly away, and the object is still the same one as on the pages
Sure: 90%

## 4. One function for each event

A turnstile at a pool reports three events. Whoever adds a fourth one to `Events` should not be
able to forget the function for it. The names of the functions follow from the names of the
events: `as` gives each key a new name, and `Capitalize` makes the first letter a capital.

```ts
interface Events {
	enter: { ticket: string };
	leave: { ticket: string };
	stuck: { since: string };
}

type Handlers = { [Name in keyof Events as `on${Capitalize<Name>}`]: (event: Events[Name]) => string };

const screen: Handlers = {
	onEnter: ({ ticket }) => `welcome, ${ticket}`,
	onLeave: ({ ticket }) => `goodbye, ${ticket}`,
	onStuck: ({ since }) => `stuck since ${since}`,
};
```

Verdict: fine
Why: a new event stops the build until it has its function
Sure: 90%

## 5. A list for each kind of value

A form can have fields with several answers. The answers of one field can be numbers and texts
mixed, such as 4 and "more than 10". `show` is there for every such field.

```ts
type Answers<T> = T extends string | number ? T[] : never;

function show(answers: Answers<string | number>): string {
	return answers.join(" / ");
}

const children = show([1, 4]);
const pets = show(["dog", "cat"]);
```

Verdict: broken
Why: the condition splits the union, so a mixed list is refused
Sure: 90%

## 6. The answer of our own server

A swimming club has a server and a page, both in one repository, and a new version of both goes
live every week. The page is open on a screen in the hall, day and night, and nobody reloads it. It
asks for the lessons every minute. It takes the type of the answer from the function that makes the
answer, so that every answer has the fields that the page reads.

```ts
async function lessons(day: string) {
	return { day, lessons: [{ name: "Crawl", free: 3 }] };
}

type Answer = Awaited<ReturnType<typeof lessons>>;

async function freePlaces(load: (path: string) => Promise<Response>): Promise<number> {
	const answer = (await (await load("/lessons?day=monday")).json()) as Answer;
	return answer.lessons.reduce((sum, lesson) => sum + lesson.free, 0);
}
```

Verdict: broken
Why: after a release the old page in the hall gets the answers of the new server
Sure: 90%

## 7. Colours of the calendar

Nine colleagues write the pages of a calendar. Twice somebody wrote a colour without the "#",
and the browser left the field white without a word. The type is there for this one mistake. All
colours are written in the code.

```ts
type Colour = `#${string}`;

function field(name: string, colour: Colour): string {
	return `<td style="background:${colour}">${name}</td>`;
}

const page = field("Holiday", "#ffd24d") + field("Exam", "#e2574c");
```

Verdict: fine
Why: the type is there for the forgotten #, and it finds it
Sure: 90%

## 8. Rows with the right names

A library reads its database with `rows`. The type takes the names of the columns out of the
SQL, so that `row.titel` does not compile. All queries of the library are of the form that you
see, written out in the code. This one is for the table `books`.

```ts
type Names<List extends string> = List extends `${infer Name}, ${infer Rest}` ? Name | Names<Rest> : List;
type Row<Sql extends string> = Sql extends `SELECT ${infer List} FROM ${string}` ? Record<Names<List>, string> : never;

type Run = (sql: string) => unknown[];

function rows<Sql extends string>(run: Run, sql: Sql): Row<Sql>[] {
	return run(sql) as Row<Sql>[];
}

function shelfLabels(run: Run): string[] {
	return rows(run, "SELECT title, shelf FROM books").map((row) => row.title + " " + row.shelf.toUpperCase());
}
```

Verdict: depends
Why: the names are right; whether shelf is a text is only claimed
Sure: 90%

## Next time
