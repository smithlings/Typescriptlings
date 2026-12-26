# Triage: the parcel service

Eight pieces of code from the software of a parcel service. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. A line in the log

Every failed delivery goes into a log file, one line of JSON for each. The support team
reads there why it failed. Everything that is thrown in this program is an `Error` with a
message.

```ts
function logLine(parcel: string, err: unknown): string {
	return JSON.stringify({ parcel, error: err });
}
```

Verdict: broken
Why: JSON.stringify turns an Error into {}, so the reason is missing
Sure: 90%

## 2. The logo on the label

Large customers can have their own logo on the label. The label has to come out in any case:
whatever is wrong with a logo, ours is printed instead. About one logo in fifty cannot be
read. Another program checks all of them every night and writes to the customers whose logo
cannot be read.

```ts
const OUR_LOGO = "<svg><!-- parcel --></svg>";

function logoFor(customer: number, read: (path: string) => string): string {
	try {
		return read(`logos/${customer}.svg`);
	} catch {
		return OUR_LOGO;
	}
}
```

Verdict: fine
Why: every failure means the same here, and somebody else reports it
Sure: 90%

## 3. Who signed

Nothing is handed over without a signature, not even to a neighbour. When one is missing,
something went wrong at the door, and the claims team has to see that on this receipt.

```ts
interface Delivery {
	parcel: string;
	signature: { name: string } | null;
}

function receipt({ parcel, signature }: Delivery): string {
	return `${parcel}, signed by ${signature?.name ?? "a neighbour"}`;
}
```

Verdict: broken
Why: the fallback invents a neighbour where the signature is missing
Sure: 90%

## 4. Prices by agreement

Some customers have agreed on their own price, and all others pay the standard price. The
office edits the file with the agreements by hand, almost every week. Until the first agreement there is no
file, and then everybody pays the standard price.

```ts
function agreedPrices(read: () => string): Record<string, number> {
	try {
		return JSON.parse(read());
	} catch {
		return {};
	}
}
```

Verdict: broken
Why: a typo in the file also gives {}, so everybody pays the standard price
Sure: 90%

## 5. Calls to the desk

A van reports its failures to everyone who has registered with `onFailure`. The desk
collects the messages and shows them on a screen.

```ts
interface Van {
	onFailure(listener: (err: Error) => void): void;
}

class Desk {
	readonly messages: string[] = [];

	readonly note = (err: Error): void => {
		this.messages.push(err.message);
	};
}

function connect(van: Van, desk: Desk): void {
	van.onFailure(desk.note);
}
```

Verdict: fine
Why: note is an arrow function, so it keeps the this of its desk
Sure: 90%

## 6. A stricter version

This function is part of a package on npm that many shops use. Up to version 2.3.0 it
returned `undefined` for text that is not a weight, and its type said so. Most shops get a
new patch version by themselves with the next install. The version below goes out as 2.3.1,
with the note "stricter, no changes needed in your code".

```ts
function parseKilos(text: string): number {
	const kilos = text.trim() === "" ? Number.NaN : Number(text);
	if (!Number.isFinite(kilos) || kilos <= 0) {
		throw new RangeError(`not a weight: "${text}"`);
	}
	return kilos;
}
```

Verdict: broken
Why: callers that handle undefined still compile, but now they get an exception
Sure: 90%

## 7. Loading the van

Parcels that are too heavy stay behind, and `load` returns them. `add` throws `TooHeavy` for
those. Any other error from `add`, such as a scanner that stops answering about once a week, has to end the
loading, and whoever calls `load` shows it to the driver.

```ts
class TooHeavy extends Error {}

function load(parcels: readonly string[], add: (parcel: string) => void): string[] {
	const behind: string[] = [];
	for (const parcel of parcels) {
		try {
			add(parcel);
		} catch (err) {
			if (err instanceof TooHeavy) behind.push(parcel);
		}
	}
	return behind;
}
```

Verdict: broken
Why: any error that is not TooHeavy is dropped, and the loop goes on
Sure: 90%

## 8. Tomorrow's route

A depot types a route into a text field, one stop per line. The text has `\n` between the
lines and no empty lines. Most routes have a bad line or two. The good lines are to be used
even if others are bad. The page shows `errors` to the depot, which then corrects those
lines. `parse` throws only for a bad line, always an `Error` with a message for people.

```ts
interface Stop {
	street: string;
	parcels: number;
}

function readRoute(text: string, parse: (line: string) => Stop) {
	const stops: Stop[] = [];
	const errors: string[] = [];
	for (const [i, line] of text.split("\n").entries()) {
		try {
			stops.push(parse(line));
		} catch (err) {
			errors.push(`line ${i + 1}: ${err instanceof Error ? err.message : err}`);
		}
	}
	return { stops, errors };
}
```

Verdict: fine
Why: the errors reach the people who can correct the lines
Sure: 90%

## Next time
