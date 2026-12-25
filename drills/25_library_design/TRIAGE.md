# Drill: library design

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. A new state for a parcel

This is part of a package that some 400 shops use. In version 3.1.0, `Status` was
`"packed" | "sent" | "delivered"`. The next release is 3.2.0 and adds `"returned"`. The
README advises shops to keep their own texts in a `Record<Status, string>`, so that the compiler
tells them if one is missing. The notes for 3.2.0 say "no changes needed in your code".

```ts
type Status = "packed" | "sent" | "delivered" | "returned";

function statusOf(events: readonly { status: Status; at: number }[]): Status | undefined {
	return events.toSorted((a, b) => b.at - a.at)[0]?.status;
}
```

## 2. A better word

This function belongs to a package that is downloaded a million times a week, by users of TypeScript
and of JavaScript. Up to and including 5.3.0, its first parameter was called `s`. The version below
is to come out as 5.3.1, and the name of the parameter is all that has changed.

```ts
/** Shortens a text to at most `max` characters and ends it with a dot if something was cut. */
export function shorten(text: string, max = 80): string {
	const characters = [...new Intl.Segmenter().segment(text)];
	if (characters.length <= max) return text;
	const kept = characters.slice(0, max - 1).map((c) => c.segment);
	return `${kept.join("").trimEnd()}.`;
}
```

## 3. The last administrator

A club's website needs at least one administrator, or nobody can change it any more. `store` is a
database on another machine, and each call takes some 20 ms. When a committee steps down, its
members meet and remove themselves, often all in the same minute and sometimes in the same moment.

```ts
interface Store {
	admins(): Promise<string[]>;
	removeAdmin(member: string): Promise<void>;
}

async function stepDown(store: Store, member: string): Promise<string> {
	const admins = await store.admins();
	if (!admins.includes(member)) return "You are not an administrator.";
	if (admins.length === 1) return "Name someone else first.";
	await store.removeAdmin(member);
	return "Done.";
}
```

## 4. The weight of a parcel

A package for shops exports the type `Parcel`, a function `load` that returns parcels, and the two
functions below. In the last release the type had no `grams`. The next one is to be a minor release.
The shops asked for the weight on the label. All of them use TypeScript.

```ts
export interface Parcel {
	id: string;
	town: string;
	grams: number;
}

export function latest(parcels: readonly Parcel[]): Parcel | undefined {
	return parcels.at(-1);
}

export function label(parcel: Parcel): string {
	return `${parcel.id}\n${parcel.town}\n${(parcel.grams / 1000).toFixed(1)} kg`;
}
```

## 5. Checking a recipe

A package checks recipes before a cookbook is printed, and exports this function with two others
like it. The README says: "Each check adds its problems to the end of the list you pass and leaves
the others alone." The example there passes one list to all three checks.

```ts
interface Recipe {
	title: string;
	steps: string[];
}

function checkSteps(recipe: Recipe, problems: string[]): void {
	if (recipe.steps.length === 0) problems.push("The recipe has no steps.");
	for (const [i, step] of recipe.steps.entries()) {
		if (step.trim() === "") problems.push(`Step ${i + 1} is empty.`);
	}
}
```

## 6. Lists for the spreadsheet

A package turns rows into CSV text, and most of its users call `toCsv(rows)` and send the file to
some other program. Up to and including 2.3.0, the default separator was a comma. A user in Germany
asked for a semicolon, since the spreadsheet there expects one. The version below is released as
2.4.0, with the note "opens directly in more spreadsheets".

```ts
interface CsvOptions {
	/** Stands between two fields. Default: ";" */
	separator?: string;
}

function toCsv(rows: readonly (readonly string[])[], options: CsvOptions = {}): string {
	const { separator = ";" } = options;
	const quote = (field: string): string =>
		/["\r\n]/.test(field) || field.includes(separator) ? `"${field.replaceAll('"', '""')}"` : field;
	return rows.map((row) => row.map(quote).join(separator)).join("\n");
}
```

## 7. Tidying up inside

This file is `internal/pad.ts` in a package for bar codes, which is published as compiled
JavaScript. Until now `pad` took the width first and the digits second. The package's `exports` map
has the single entry `".": "./index.js"`, and `index.ts` exports only `encode` and `decode`, which
have been adapted. A patch release is planned. Several users write every month that they miss a
public `pad`.

```ts
export function pad(digits: string, width: number): string {
	if (!/^\d+$/.test(digits)) throw new TypeError(`not a number: "${digits}"`);
	return digits.padStart(width, "0");
}
```

## 8. Degrees or a pair?

A package for maps exports `distance`. It was written this spring with four numbers as parameters.
This week it got two points instead, and the old form is gone. The package came out as 1.4.0 in May,
and the next release is to be 1.5.0. A release contains everything that is on the main branch on
that day.

```ts
interface Point {
	lat: number;
	lon: number;
}

function distance(a: Point, b: Point): number {
	const rad = Math.PI / 180;
	const dLat = (b.lat - a.lat) * rad;
	const dLon = (b.lon - a.lon) * rad;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
	return 12_742 * Math.asin(Math.sqrt(h));
}
```

## 9. A more precise error

The README of this package says: "`parseIban` throws an `IbanError` if the text is not an IBAN.
Check it with `instanceof`. The wording of `message` may change in any release." Up to and including
4.6.0, it threw a plain `IbanError` for every problem. 4.7.0 adds and exports the class
`CountryError`. Forms on many sites run into these errors all day long.

```ts
class IbanError extends Error {
	override name = "IbanError";
}

class CountryError extends IbanError {
	readonly country: string;
	constructor(country: string) {
		super(`unknown country "${country}"`);
		this.country = country;
	}
}

function parseIban(text: string): string {
	const iban = text.replaceAll(" ", "").toUpperCase();
	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) throw new IbanError("not an IBAN");
	const country = iban.slice(0, 2);
	if (!["DE", "FR", "NL"].includes(country)) throw new CountryError(country);
	return iban;
}
```
