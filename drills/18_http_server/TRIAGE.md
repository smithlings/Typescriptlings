# Drill: the HTTP server

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. A route for the driver

A laundry plans the next stop for its drivers on the web server, about a hundred times an hour. A
tour has at most 40 stops, and the form does not accept more. The other pages have to stay quick.

```ts
interface Stop {
	name: string;
	x: number;
	y: number;
}

function tour(stops: readonly Stop[]): string[] {
	const left = [...stops];
	const order: string[] = [];
	let here = { x: 0, y: 0 };
	while (left.length > 0) {
		left.sort((a, b) => Math.hypot(a.x - here.x, a.y - here.y) - Math.hypot(b.x - here.x, b.y - here.y));
		const next = left.shift()!;
		order.push(next.name);
		here = next;
	}
	return order;
}
```

## 2. Three free answers

A site answers legal questions with a language model. Without an account, a visitor gets three
answers a day, because each one costs the site money. `used` is a `Map` in the only process of the
site and is emptied at midnight. `ask` takes about ten seconds. Every day some visitors send a
whole list of questions at once with a script.

```ts
async function answer(
	used: Map<string, number>,
	visitor: string,
	question: string,
	ask: (question: string) => Promise<string>,
): Promise<string> {
	const count = used.get(visitor) ?? 0;
	if (count >= 3) return "Please sign in to ask more.";
	const text = await ask(question);
	used.set(visitor, count + 1);
	return text;
}
```

## 3. Tags for a recipe

Visitors of a recipe site add tags to a recipe, separated by commas, such as `quick, one-pot`. The
server checks the text with this function before it stores it. The field takes up to 200
characters, and anyone can type into it. The whole site is one Node process.

```ts
const TAGS = /^(\s*[\w-]+\s*,?)+$/;

function areTags(text: string): boolean {
	return TAGS.test(text);
}
```

## 4. The jar by the door

A hairdresser counts the tips in the jar every evening and stores them in whole cents. At the end
of the month the total goes on a note for the staff.

```ts
function tipNote(cents: readonly number[]): string {
	let total = 0;
	for (const evening of cents) total += evening;
	return `Tips this month: ${(total / 100).toFixed(2)} €`;
}
```

## 5. New prices every hour

Once an hour, a travel agency loads a file with all flight prices into its web server. The file has
300 MB, and turning its text into objects takes about three seconds. A visitor must never wait
longer than a second for a page. For this reason the function uses the async functions of
`node:fs/promises`.

```ts
interface Price {
	flight: string;
	cents: number;
}

async function loadPrices(path: string): Promise<Map<string, number>> {
	const text = await readFile(path, "utf8");
	const prices = JSON.parse(text) as Price[];
	return new Map(prices.map((price) => [price.flight, price.cents]));
}
```

## 6. A list of the members

A hiking club prints its members in alphabetical order, as in a phone book, so that people find
each other. The members typed their family names themselves, and the club has some with names such
as Özdemir, de Vries and Ångström.

```ts
interface Member {
	family: string;
	phone: string;
}

function phoneList(members: readonly Member[]): string[] {
	return members.map((member) => `${member.family}, ${member.phone}`).toSorted();
}
```

## 7. Text from a scan

A law firm uploads scanned letters to its web server, about fifty a day, and wants to search in
them. The program `converter` reads the text out of one scan and needs about eight seconds of
computing for it. The server has eight cores and lets at most two of these run at a time. `run` is `execFile` from `node:child_process`, made into
a promise with `promisify`: it starts a program and resolves when that program ends.

```ts
async function textOf(converter: string, scan: string): Promise<string> {
	const { stdout } = await run(converter, [scan]);
	const lines = stdout.split("\n").map((line) => line.trim());
	return lines.filter((line) => line !== "").join("\n");
}
```

## 8. Every shop in every region

A chain of shoe shops collects the sales of the day. It has 12 regions with about 80 shops each.
The till system allows 100 open connections, and a request above that fails. The twelve regions
have always been the same.

```ts
interface Tills {
	shops(region: string): Promise<string[]>;
	sales(shop: string): Promise<number>;
}

async function salesPerRegion(tills: Tills, regions: readonly string[]): Promise<number[]> {
	return Promise.all(
		regions.map(async (region) => {
			const shops = await tills.shops(region);
			const sales = await Promise.all(shops.map((shop) => tills.sales(shop)));
			return sales.reduce((sum, cents) => sum + cents, 0);
		}),
	);
}
```

## 9. The readings of a meter

A water company shows its customers a curve with the average of each day. `readings` holds what the
meter of one customer has sent, and the work takes about ten microseconds for each reading. The
page is served by the only process of the website, and no other visitor may wait longer than 100
ms because of it.

```ts
interface Reading {
	at: string;
	litres: number;
}

function dailyAverage(readings: readonly Reading[]): Map<string, number> {
	const days = Map.groupBy(readings, (reading) => reading.at.slice(0, 10));
	const out = new Map<string, number>();
	for (const [day, ofDay] of days) {
		out.set(day, ofDay.reduce((sum, reading) => sum + reading.litres, 0) / ofDay.length);
	}
	return out;
}
```
