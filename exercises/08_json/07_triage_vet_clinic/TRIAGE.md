# Triage: the vet clinic

Nine pieces of code from the software of a small vet clinic. Data comes in from forms,
devices and other clinics, and goes out again. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. How much to give

The assistants type the weight in kilos, some of them with a point and some with a comma.
When the text is not a weight, the form asks again, and `undefined` tells it to.

```ts
function doseMl(weight: string, mlPerKilo: number): number | undefined {
	const kilos = Number.parseFloat(weight);
	return kilos > 0 ? kilos * mlPerKilo : undefined;
}
```

Verdict:
Why:
Sure:

## 2. The number on the chip

The chip scanner sends text in exactly this shape: `{"chip": 276098106234517}`. A chip
number always has 15 digits, and the first one is never 0. The card shows the digits.

```ts
function chipOnCard(message: string): string {
	const reading: { chip: number } = JSON.parse(message);
	return String(reading.chip);
}
```

Verdict:
Why:
Sure:

## 3. Settings of an owner

`column` holds what this program stored for one owner. Nothing else has ever written to it,
and every version stored its complete `Settings` with `JSON.stringify`. The field
`reminders` is new in the version that goes out tonight. Tonight's update also runs a script
on the database, which is not shown here.

```ts
interface Settings {
	language: string;
	reminders: string[];
}

function reminderCount(column: string): number {
	const settings = JSON.parse(column) as Settings;
	return settings.reminders.length;
}
```

Verdict:
Why:
Sure:

## 4. Handing over the ward

In the evening this text is saved to a file. In the morning the day shift opens the file
to see what each animal weighed last. `JSON.stringify` writes the fields of each object it
meets, as in exercise 03, and the `2` only indents the text.

```ts
interface Ward {
	date: string;
	kilos: Map<string, number>;
}

function handover(ward: Ward): string {
	return JSON.stringify(ward, null, 2);
}
```

Verdict:
Why:
Sure:

## 5. Tablets for a guest

Other clinics send their animals over as JSON. Some of them leave the weight out. The page
prints the number of tablets, or "ask the owner" when it gets `undefined`. The return type
`value is Animal` tells the compiler: when this function returns true, treat the value as an
`Animal`.

```ts
interface Animal {
	name: string;
	kilos: number;
}

function isAnimal(value: unknown): value is Animal {
	return typeof value === "object" && value !== null && "name" in value;
}

function tablets(body: string, kilosPerTablet: number): number | undefined {
	const animal: unknown = JSON.parse(body);
	return isAnimal(animal) ? Math.ceil(animal.kilos / kilosPerTablet) : undefined;
}
```

Verdict:
Why:
Sure:

## 6. Visits by owner

The reception wants one list of visits for each owner, in the order in which the visits
took place. `visits` already has that order.

```ts
interface Visit {
	owner: string;
	animal: string;
}

function byOwner(visits: readonly Visit[]): Map<string, Visit[]> {
	const groups = new Map<string, Visit[]>();
	for (const visit of visits) {
		if (!groups.has(visit.owner)) groups.set(visit.owner, []);
		groups.get(visit.owner)!.push(visit);
	}
	return groups;
}
```

Verdict:
Why:
Sure:

## 7. What the vet decided

For each drug there is a standard amount. The vet may write down another one, and 0 means
that the animal gets none today. `null` means that the vet has written nothing.

```ts
function amount(byVet: number | null, standard: number): string {
	return `${byVet || standard} ml`;
}
```

Verdict:
Why:
Sure:

## 8. A number to forget

An owner may ask the clinic to forget their phone number, and `phone` is `undefined` from
then on. This text is then sent to the national pet register, which has to forget the number
too. The register finds the owner by `id`.

```ts
interface Owner {
	id: string;
	name: string;
	phone: string | undefined;
}

function toRegister(owner: Owner): string {
	return JSON.stringify(owner);
}
```

Verdict:
Why:
Sure:

## 9. One step back

The card of an animal has an undo button, and this class keeps the earlier versions while
the page is open. A card has a name, a weight such as 4.5, and a list of notes.

```ts
interface Card {
	name: string;
	kilos: number;
	notes: string[];
}

class Undo {
	#steps: string[] = [];

	save(card: Card): void {
		this.#steps.push(JSON.stringify(card));
	}

	back(): Card | undefined {
		const step = this.#steps.pop();
		return step === undefined ? undefined : (JSON.parse(step) as Card);
	}
}
```

Verdict:
Why:
Sure:

## Next time
