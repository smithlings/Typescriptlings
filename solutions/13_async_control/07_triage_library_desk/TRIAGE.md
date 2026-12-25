# Triage: the library desk

Ten pieces of code from the software of a small public library. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. The name on the card

The form on the website trims what members type. Someone who empties the nickname
field is saved with `""`, and someone who never opened the form has `null`. The
library prints a card for both, with the nickname if there is one and otherwise the full
name.

```ts
interface Member {
	fullName: string;
	nickname: string | null;
}

function nameOnCard(member: Member): string {
	return member.nickname || member.fullName;
}
```

Verdict: fine
Why: "" and null both mean no nickname here, so || is what is wanted
Sure: 90%

## 2. Borrowing the scanner

The branch has one barcode scanner. It has to be open while `work` talks to it, and
closed afterwards, whatever happens. The promise from `work` settles when it is
done with the scanner.

```ts
interface Scanner {
	open(): Promise<void>;
	close(): Promise<void>;
	read(): Promise<string>;
}

async function withScanner<T>(scanner: Scanner, work: (s: Scanner) => Promise<T>): Promise<T> {
	await scanner.open();
	try {
		return work(scanner);
	} finally {
		await scanner.close();
	}
}
```

Verdict: broken
Why: return without await runs finally while work is still using the scanner
Sure: 90%

## 3. May this member borrow again?

Late fees are amounts such as 0.10 or 2.50. `paid` is what the member has put on
the desk, and someone who pays the exact amount may borrow again.

```ts
interface Fee {
	title: string;
	euros: number;
}

function mayBorrow(fees: readonly Fee[], paid: number): boolean {
	const owed = fees.reduce((sum, fee) => sum + fee.euros, 0);
	return paid >= owed;
}
```

Verdict: broken
Why: 0.1 + 0.2 is a hair more than 0.3, so an exact payment is refused
Sure: 90%

## 4. The next book due back

Due dates are stored as text such as `2026-03-09`, always in that form. The page
shows the earliest one, or no line at all when nothing is on loan.

```ts
interface Loan {
	title: string;
	due: string;
}

function nextDue(loans: readonly Loan[]): string | undefined {
	const dates = loans.map((loan) => loan.due);
	return dates.toSorted()[0];
}
```

Verdict: fine
Why: dates written year first with leading zeros sort correctly as text
Sure: 90%

## 5. Extending a loan

`central.extend` asks the computer of the city library, over the network, for four more
weeks. The member is promised those four weeks and no more. Some afternoons the request
arrives, but the answer gets lost on the way back and the call rejects. Asking again at
once is allowed.

```ts
interface Central {
	extend(loanId: string): Promise<void>;
}

async function extendLoan(central: Central, loanId: string): Promise<void> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await central.extend(loanId);
		} catch (err) {
			if (attempt === 3) throw err;
		}
	}
}
```

Verdict: depends
Why: whether asking twice for the same loan extends it twice
Sure: 90%

## 6. One copy, one name

The library has one copy of each new book and promises it to one member. The reading
club has forty members, and they all open the page when the new list comes out. The store
is a database on another machine. `add` writes a row, whatever is there already.

```ts
interface Holds {
	find(bookId: string): Promise<string | undefined>;
	add(bookId: string, memberId: string): Promise<void>;
}

async function hold(holds: Holds, bookId: string, memberId: string): Promise<boolean> {
	const holder = await holds.find(bookId);
	if (holder !== undefined) return false;
	await holds.add(bookId, memberId);
	return true;
}
```

Verdict: broken
Why: two members can both find no holder before either one is added
Sure: 90%

## 7. Labels for a shelf

The label printer takes one job at a time and rejects a second one while it is busy.
`print` resolves when the label is out.
The labels are stuck on in the order they come out, so that has to be the order of
the shelf.

```ts
interface Printer {
	print(text: string): Promise<void>;
}

async function printLabels(printer: Printer, shelf: readonly { code: string; title: string }[]): Promise<void> {
	for (const book of shelf) {
		await printer.print(`${book.code} ${book.title}`);
	}
}
```

Verdict: fine
Why: the printer can only take one at a time, so waiting for each is needed
Sure: 90%

## 8. A new reading list

Members can keep several reading lists on the website. Every list starts with the
library's welcome book, and the page adds more with `list.books.push(title)`.

```ts
interface ReadingList {
	name: string;
	open: boolean;
	books: string[];
}

const EMPTY: ReadingList = { name: "My list", open: false, books: ["Welcome to the library"] };

function newList(name: string): ReadingList {
	return { ...EMPTY, name };
}
```

Verdict: broken
Why: spread copies one level, so all lists share the books array of EMPTY
Sure: 90%

## 9. A short rest

The visitor counter at the front door calls this once a second between two readings, and
runs day and night. `shutdown` is one signal for the whole program, and
it aborts when the power button is pressed. `addEventListener("abort", f)` makes a signal call
f when it aborts, and `once` takes f away after that call.

```ts
function pause(ms: number, shutdown: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		shutdown.addEventListener(
			"abort",
			() => {
				clearTimeout(timer);
				reject(shutdown.reason);
			},
			{ once: true },
		);
	});
}
```

Verdict: broken
Why: each call leaves a listener on a signal that lives as long as the program
Sure: 90%

## 10. Lending a book

The desk must not wait for the statistics, and a count that gets lost now and then does
not matter. `count` is an async function.

```ts
interface Desk {
	loans: { add(bookId: string, memberId: string): Promise<void> };
	stats: { count(bookId: string): Promise<void> };
}

async function lend({ loans, stats }: Desk, bookId: string, memberId: string): Promise<void> {
	await loans.add(bookId, memberId);
	stats.count(bookId).catch((err: unknown) => console.error("statistics:", err));
}
```

Verdict: fine
Why: nobody needs to wait for the count, and its rejection is handled
Sure: 90%

## Next time
