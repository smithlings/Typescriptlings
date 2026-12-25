# Drill: the HTTP client

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. Is everything in stock?

A wholesaler for restaurants checks an order before it is accepted. The stock service allows 50 open
requests at a time and refuses any more. The customer then has to send the order again. Orders come
in one at a time, and an order has one line for each product.

```ts
interface Line {
	product: string;
	pieces: number;
}

async function missing(lines: readonly Line[], inStock: (product: string) => Promise<number>): Promise<string[]> {
	const stock = await Promise.all(lines.map((line) => inStock(line.product)));
	return lines.filter((line, i) => line.pieces > stock[i]!).map((line) => line.product);
}
```

## 2. The words of the song

A music player shows the words of the song that is playing. `fetchWords` takes about a second, and
many listeners skip through several songs in that time. `play` is called for each of them, and the
player always plays the last one.

```ts
interface Song {
	id: string;
	title: string;
}

function createPlayer(fetchWords: (id: string) => Promise<string>, show: (text: string) => void) {
	let current: Song | undefined;

	async function showWords(): Promise<void> {
		if (current === undefined) return;
		const words = await fetchWords(current.id);
		show(`${current.title}\n${words}`);
	}

	return {
		async play(song: Song): Promise<void> {
			current = song;
			await showWords();
		},
	};
}
```

## 3. The guest at the door

The door of an office building opens slowly. `door.visitor` is whoever has rung the bell, and the
porter's program sets it to `null` when they walk away, as one visitor in twenty does. Someone who
has left is not greeted. If another person rings before the door is open, that person is greeted.

```ts
interface Door {
	visitor: { name: string } | null;
	open(): Promise<void>;
}

async function welcome(door: Door, say: (text: string) => void): Promise<void> {
	if (door.visitor === null) return;
	await door.open();
	if (door.visitor === null) return;
	say(`Welcome, ${door.visitor.name}!`);
}
```

## 4. Who was first?

A coffee importer asks its offices in Lisbon, Berlin and Istanbul for offers, and the first answer
gets the order. Each office sends the time of its answer with its own offset, for example
`2026-03-09T10:15:00+01:00`, where `+01:00` says how far the clock there is ahead of UTC. The
answers usually arrive within the same hour.

```ts
interface Answer {
	office: string;
	sentAt: string;
}

function first(answers: readonly Answer[]): string | undefined {
	const times = answers.map((answer) => answer.sentAt).toSorted();
	return answers.find((answer) => answer.sentAt === times[0])?.office;
}
```

## 5. Weather for the farms

An insurance company looks up the rain of last month for each of its 30,000 farms. The weather
service answers at most 20 requests at once and refuses the others. The list is therefore cut into
groups of 20.

```ts
function groupsOf<T>(items: readonly T[], size: number): T[][] {
	return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

async function rainPerFarm(farms: readonly string[], rain: (farm: string) => Promise<number>): Promise<number[]> {
	const groups = await Promise.all(
		groupsOf(farms, 20).map(async (group) => {
			const out: number[] = [];
			for (const farm of group) out.push(await rain(farm));
			return out;
		}),
	);
	return groups.flat();
}
```

## 6. Through the proxy

Some customers of a backup program sit behind a proxy, a server that passes their requests on. The
settings are read once when the program starts, frozen with `Object.freeze`, and never replaced.
`retry` calls the function up to five times, over several minutes, which happens every day when an
office loses its connection.

```ts
interface Settings {
	readonly server: string;
	readonly proxy: { host: string; port: number } | undefined;
}

async function upload(
	settings: Settings,
	retry: <T>(attempt: () => Promise<T>) => Promise<T>,
	send: (host: string, port: number) => Promise<string>,
): Promise<string> {
	if (settings.proxy === undefined) return retry(() => send(settings.server, 443));
	return retry(() => send(settings.proxy!.host, settings.proxy!.port));
}
```

## 7. New prices for the catalogue

A shop for spare parts sets a new price for all 20,000 parts, a few times a year. The other side
accepts ten requests at once. `slots.run(work)` calls `work` as soon as fewer than ten others are
running, and otherwise keeps it in a queue. If one request fails, the program ends with that error
and is started again by hand, which is harmless.

```ts
interface Part {
	id: string;
	cents: number;
}

interface Slots {
	run<T>(work: () => Promise<T>): Promise<T>;
}

async function setPrices(parts: readonly Part[], slots: Slots, put: (part: Part) => Promise<void>): Promise<number> {
	await Promise.all(parts.map((part) => slots.run(() => put(part))));
	return parts.length;
}
```

## 8. How full are the car parks?

A city shows on a large board how many spaces are free in its 14 car parks. Every car park has a
small computer of its own, which answers in about 300 ms. The board asks for new numbers every
minute, and they have to be on it within two seconds. If one does not answer, `free` resolves to
`undefined`.

```ts
interface CarPark {
	name: string;
	free(): Promise<number | undefined>;
}

async function boardLines(carParks: readonly CarPark[]): Promise<string[]> {
	const board: string[] = [];
	for (const carPark of carParks) {
		const free = await carPark.free();
		board.push(`${carPark.name}: ${free ?? "?"}`);
	}
	return board;
}
```

## 9. Keeping the line open

A chat program tells its server every 30 seconds that the user is still there. The server answers a
wrong token with an error, which goes into the log as a possible attack. `ping` puts `Bearer` in
front of the token and sends it. `signOut` in another file sets `session.token` to `null`. Nearly
everyone signs out at some point.

```ts
interface Session {
	token: string | null;
}

function keepAlive(session: Session, ping: (token: string) => void): void {
	if (session.token === null) return;
	setTimeout(() => {
		ping(session.token!);
		keepAlive(session, ping);
	}, 30_000);
}
```

## 10. Roses from the wholesaler

A flower shop orders from a wholesaler. `post` sends the body and rejects if there is no answer within
five seconds. On some mornings the wholesaler's service has the order and is too slow to answer. An
order must be delivered once. `reference` is the shop's own number for the order, and no two orders
have the same one.

```ts
async function orderRoses(post: (body: string) => Promise<Response>, reference: string, roses: number): Promise<boolean> {
	const body = JSON.stringify({ reference, roses });
	let cause: unknown;
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const response = await post(body);
			return response.ok;
		} catch (err) {
			cause = err;
		}
	}
	throw new Error(`order ${reference} got no answer`, { cause });
}
```
