# Triage: the print shop

Eight pieces of code from the software of a chain of print shops: a website where customers
order prints, and a worker, a second process that does the slow jobs. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Before you write broken, check that the failure is certain. Either the code fails every
time, or a sentence above it says that the failing case turns up. If you can point to
neither, ask what you would have to know. That is the fact behind "depends".

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. Settings of a branch

Every branch runs its own copy of the program and sets its variables once. Most printers can print
on both sides, and those branches do not set `DUPLEX`. The branch in the old town has an
old printer that prints on one side only, so it sets `DUPLEX=false`.

```ts
function loadConfig(env: Readonly<Record<string, string | undefined>>) {
	const spoolDir = env["SPOOL_DIR"];
	if (!spoolDir) throw new Error("SPOOL_DIR is not set");

	const duplex = env["DUPLEX"] ?? "true";
	return Object.freeze({ spoolDir, duplex: Boolean(duplex) });
}
```

Verdict: broken
Why: Boolean of the text false is true, so the old printer is told to use both sides
Sure: 90%

## 2. Invoices in the background

The queue hands out a message until `done` has been called for it. When the worker is
restarted in the middle, which happens with every new version, it gets the same message once more.
There is one worker. `render` works out the PDF from the job and from nothing else, and
`write` replaces a file that exists. The accountant wants one invoice for each job.

```ts
interface Job {
	id: string;
	customer: string;
	cents: number;
}

interface Queue {
	next(): Promise<Job>;
	done(job: Job): Promise<void>;
}

async function invoiceNext(
	queue: Queue,
	render: (job: Job) => Uint8Array,
	write: (path: string, data: Uint8Array) => Promise<void>,
): Promise<void> {
	const job = await queue.next();
	await write(`invoices/${job.id}.pdf`, render(job));
	await queue.done(job);
}
```

Verdict: fine
Why: a second run writes the same bytes to the same file
Sure: 90%

## 3. Pages so far

The status page counts the pages while they are printed. It shows how many pages were
printed since it was opened. Only one job is printed at a time. The server calls this once
each time somebody opens the page, which is some thousand times a day, and forgets the
result when the page is closed. `printer` comes from another module. It is an
`EventEmitter`, the Node class that calls its listeners whenever something happens.

```ts
function countPages(printer: EventEmitter): { pages: number } {
	const status = { pages: 0 };
	printer.on("page", () => {
		status.pages++;
	});
	return status;
}
```

Verdict: depends
Why: whether printer is one object for the whole server or a new one for each page view
Sure: 90%

## 4. Letterheads

Offices can order prints on their own letterhead. There are about 300 of them, 2 MB in all, in a
folder that is part of each new version and never changes while the program runs. The server
calls this once and starts to listen for requests afterwards. Without the letterheads
it should not start at all.

```ts
function loadLetterheads(dir: string): Map<string, string> {
	const letterheads = new Map<string, string>();
	for (const file of readdirSync(dir)) {
		letterheads.set(file, readFileSync(join(dir, file), "utf8"));
	}
	return letterheads;
}
```

Verdict: fine
Why: it runs once before anybody can send a request, so nobody waits for it
Sure: 90%

## 5. Paying from the account

A school pays its prints from an account that it fills up in advance. All its teachers use the same
account, and in the first week of a term several of them order in the same second. `load`
and `save` talk to a database on another machine, and `save` writes the row as it is given.

```ts
interface Account {
	id: string;
	cents: number;
}

interface Accounts {
	load(id: string): Promise<Account>;
	save(account: Account): Promise<void>;
}

function charge(account: Account, cents: number): Account {
	if (account.cents < cents) throw new Error("not enough money in the account");
	return { ...account, cents: account.cents - cents };
}

async function pay(accounts: Accounts, id: string, cents: number): Promise<void> {
	const account = await accounts.load(id);
	await accounts.save(charge(account, cents));
}
```

Verdict: broken
Why: two payments load the same balance, and the second save wipes out the first
Sure: 90%

## 6. A link to the preview

A customer gets a link to a preview of the print. It works for 48 hours and not a moment longer,
counted from `sentAt`, which is in milliseconds. The server creates `new PreviewLinks()` once.
A test passes its own clock.

```ts
class PreviewLinks {
	readonly #now: () => number;

	constructor(now: () => number = Date.now) {
		this.#now = now;
	}

	works(sentAt: number): boolean {
		return this.#now() - sentAt <= 48 * 60 * 60 * 1000;
	}
}
```

Verdict: fine
Why: Date.now does not use this, and it is called anew for each question
Sure: 90%

## 7. A better name

Until today the field `cents` was called `total`, and people kept asking whether that was in
euros. The page that shows the quote is in the same repository and has the new name too.
Both go out together, at night, when nobody has the page open. Some large customers order
through programs of their own. The compiler and all tests are green.

```ts
interface Quote {
	cents: number;
	days: number;
}

function getQuote(price: (pages: number) => Quote, pages: number): Response {
	return Response.json(price(pages));
}
```

Verdict: depends
Why: whether anyone outside this repository reads the answer, such as a customer's own program
Sure: 90%

## 8. Monday at eight

Customers sign in with a password. `scryptSync` turns it into a hash and is slow on purpose,
about 300 ms, so that a stolen list of hashes is of little use. The salt is a random value that
is kept with each user and goes into the hash. On Mondays at eight, some forty offices sign in
within a few seconds. The website is one Node process, and its other pages have to stay quick.

```ts
interface User {
	salt: Buffer;
	hash: Buffer;
}

async function isPassword(user: User, password: string): Promise<boolean> {
	const hash = scryptSync(password, user.salt, 64);
	return timingSafeEqual(hash, user.hash);
}
```

Verdict: broken
Why: each hash blocks the process for 300 ms, and forty of them add up to twelve seconds
Sure: 90%

## Next time
