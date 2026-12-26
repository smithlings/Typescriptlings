# Triage: the small cinema

Ten pieces of code from the website and the back office of a small cinema. For each one
decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. Popcorn for members

Members get free popcorn at the premiere. `isMember` asks the membership server, and it
always gets an answer. The result is the list for the popcorn stand.

```ts
async function popcornList(guests: readonly string[], isMember: (guest: string) => Promise<boolean>): Promise<string[]> {
	return guests.filter(async (guest) => await isMember(guest));
}
```

Verdict: broken
Why: filter gets a promise from the callback, and a promise is always truthy
Sure: 90%

## 2. One seat, one guest

The cinema has one server with one process, and this object holds all the seats that are
taken. Two guests often click on the same seat at the same time, and only one may get it.
`confirm` sends a mail and never rejects.

```ts
class Seats {
	readonly #taken = new Map<string, string>();
	readonly #confirm: (guest: string, seat: string) => Promise<void>;

	constructor(confirm: (guest: string, seat: string) => Promise<void>) {
		this.#confirm = confirm;
	}

	async book(seat: string, guest: string): Promise<boolean> {
		if (this.#taken.has(seat)) return false;
		this.#taken.set(seat, guest);
		await this.#confirm(guest, seat);
		return true;
	}
}
```

Verdict: fine
Why: nothing else can run between has and set, because there is no await between them
Sure: 90%

## 3. Printing the programme

A small command-line tool gets the programme of the week from a server and prints it. It
calls `withLimit(load(), 60_000)`, because the server sometimes takes long. Usually it
answers in 100 ms, and then the tool should print and end at once. Node ends a program by
itself as soon as there is nothing left to wait for.

The promise `limit` resolves when `resolve` is called, and `setTimeout` calls a function after
that many milliseconds. `Promise.race` gives the result of the promise that is done first.

```ts
async function withLimit<T>(work: Promise<T>, ms: number): Promise<T | undefined> {
	const limit = new Promise<undefined>((resolve) => {
		setTimeout(() => resolve(undefined), ms);
	});
	return Promise.race([work, limit]);
}
```

Verdict: broken
Why: nobody clears the timer, so the process stays alive for the whole minute
Sure: 90%

## 4. The show is cancelled

When a show is cancelled, each guest has to get a mail. There are never more than 180
guests. `send` makes one request to a mail service and resolves when the mail is accepted. If
the service gets more requests at once than it allows, it refuses the ones above the limit,
and `send` rejects.

```ts
async function tellGuests(guests: readonly string[], send: (guest: string) => Promise<void>): Promise<void> {
	await Promise.all(guests.map((guest) => send(guest)));
}
```

Verdict: depends
Why: how many requests at once the mail service allows
Sure: 90%

## 5. What is on elsewhere

The website also shows what is on in the other cinemas of the region. Each `load` writes its
own failures to the log before it rejects. A cinema that does not answer, which happens
almost every day, is left out, and the page shows the rest. `flatMap` is a `map` that joins the
lists it gets into one.

```ts
interface Programme {
	cinema: string;
	films: string[];
}

async function region(loads: readonly (() => Promise<Programme>)[]): Promise<Programme[]> {
	const results = await Promise.allSettled(loads.map((load) => load()));
	return results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
}
```

Verdict: fine
Why: leaving out a cinema is what the page wants, and the failure is in the log already
Sure: 90%

## 6. Now showing

The projector takes two minutes to warm up. Until the film starts, the manager can take it off
the programme in the back office, which sets `hall.film` to `null`. That happens about once a week, mostly in
the last two minutes, when nobody has bought a ticket. The sign at the door
shows what this function returns.

```ts
interface Hall {
	film: { title: string } | null;
}

async function startShow(hall: Hall, warmUp: () => Promise<void>): Promise<string> {
	if (hall.film === null) return "No show tonight";
	await warmUp();
	return `Now showing: ${hall.film.title}`;
}
```

Verdict: broken
Why: film can become null during the await, after the check
Sure: 90%

## 7. The page of a film

Both requests start together, so that the page is quick. Both go to the same server, which
is down now and then, and then both of them reject. The caller catches the error and shows
"please try again", and the website has to keep running.

```ts
interface Api {
	freeSeats(film: string): Promise<number>;
	title(film: string): Promise<string>;
}

async function filmPage(api: Api, film: string): Promise<string> {
	const seats = api.freeSeats(film);
	const title = await api.title(film);
	return `${title}: ${await seats} seats left`;
}
```

Verdict: broken
Why: when title rejects, nobody ever awaits seats, and its rejection stops the process
Sure: 90%

## 8. Posters for the week

`posters` comes from a package, and the page needs one address for each film. The
documentation says that `addressOf` takes the id of a film as its only argument, and all its
examples write `posters.addressOf(id)`. The addresses always arrive.

```ts
interface Posters {
	addressOf(film: string): Promise<string>;
}

async function posterWall(posters: Posters, films: readonly string[]): Promise<string[]> {
	return Promise.all(films.map(posters.addressOf));
}
```

Verdict: depends
Why: whether addressOf uses this
Sure: 90%

## 9. The nearest free seat

When a show is sold out, the website offers a seat for the same film nearby. `cinemas` is
sorted by distance. `reserve` holds a seat if there is one left, and says whether it did. It
never rejects. On Saturdays the first two or three cinemas are often full. The guest gets
one seat, in the nearest cinema that has one.

```ts
interface Cinema {
	name: string;
	reserve(film: string): Promise<boolean>;
}

async function nearestSeat(cinemas: readonly Cinema[], film: string): Promise<string | undefined> {
	for (const cinema of cinemas) {
		if (await cinema.reserve(film)) return cinema.name;
	}
	return undefined;
}
```

Verdict: fine
Why: the next cinema may only be asked when the one before has no seat
Sure: 90%

## 10. The best plan for the week

The manager starts this from the back office, on the same process that sells the tickets.
There are 200,000 possible plans, and `rate` needs about 20 microseconds for each. The function
is async so that ticket sales go on in the meantime.

```ts
interface Plan {
	films: string[];
}

async function bestPlan(plans: readonly Plan[], rate: (plan: Plan) => number): Promise<Plan | undefined> {
	let best: Plan | undefined;
	let most = Number.NEGATIVE_INFINITY;
	for (const plan of plans) {
		const points = rate(plan);
		if (points > most) {
			best = plan;
			most = points;
		}
	}
	return best;
}
```

Verdict: broken
Why: async does not move the loop anywhere, so nothing else runs for four seconds
Sure: 90%

## Next time
