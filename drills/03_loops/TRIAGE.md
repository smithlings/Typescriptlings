# Drill: loops

`npm run drill` asks these cases a few at a time, once this chapter is finished. For each one
decide whether it is fine, broken, or whether it depends on a fact that is not given.

## 1. Bags on a small plane

Before a small plane takes off, the pilot needs the weight of all the bags together. The scale
writes one line for each bag, such as `23 kg`, and its file goes straight to this program. The scale
knows only whole kilograms from 1 to 150, and it writes every line in this form. `lines` holds these
lines and nothing else.

```ts
function totalWeight(lines: readonly string[]): number {
	let kilograms = 0;
	for (const line of lines) kilograms += Number.parseInt(line, 10);
	return kilograms;
}
```

## 2. Coins for the machine

A drinks machine takes no coin smaller than 5 cents. The owner types prices in euros, such as
0.35 or 1.20. The form saves a price only if this function returns true, so that every price
can be paid exactly.

```ts
function canBePaid(euros: number): boolean {
	return euros > 0 && euros % 0.05 === 0;
}
```

## 3. The best dictation

A teacher types in the number of mistakes in each dictation, in the order of the pile, and reads the
lowest number out to the class. There are about 25 dictations. In most weeks one or two pupils make
no mistake at all.

```ts
function fewest(mistakes: readonly number[]): number | undefined {
	let best: number | undefined;
	for (const count of mistakes) {
		if (!best || count < best) best = count;
	}
	return best;
}
```

## 4. What the members bring in

A rowing club adds up what its members pay in a year, in whole euros. The standard fee is 40. The
board can decide on another fee for a member, and the office then types it into `fee`. For everyone
else the field is missing.

```ts
interface Member {
	name: string;
	fee?: number;
}

function income(members: readonly Member[]): number {
	let euros = 0;
	for (const member of members) euros += member.fee || 40;
	return euros;
}
```

## 5. A day of eight hours

The workers of a joinery write down their hours in quarters: 0.25, 0.5, 1.75 and so on. The form
accepts nothing else. A day counts as complete if the entries add up to exactly eight hours,
which is so on most days.

```ts
function isComplete(entries: readonly number[]): boolean {
	let hours = 0;
	for (const entry of entries) hours += entry;
	return hours === 8;
}
```

## 6. What the guests think

At the end of their stay, hotel guests give a mark from 1 to 5 on a sheet of paper. Someone types
the answers in, one text for each guest, exactly as they stand there. About one guest in five leaves
the field empty, and those do not count. The hotel shows the average on its website.

```ts
function average(answers: readonly string[]): number | undefined {
	let sum = 0;
	let count = 0;
	for (const answer of answers) {
		const mark = Number(answer);
		if (Number.isNaN(mark)) continue;
		sum += mark;
		count++;
	}
	return count === 0 ? undefined : sum / count;
}
```

## 7. Splitting the rent

Flatmates share the rent equally. The rent is stored in whole cents. Each of them transfers the
share that this function returns, and the landlord expects the full rent, to the cent. There are
two to five flatmates.

```ts
function shares(rentCents: number, flatmates: readonly string[]): Map<string, number> {
	const share = Math.round(rentCents / flatmates.length);
	const out = new Map<string, number>();
	for (const name of flatmates) out.set(name, share);
	return out;
}
```

## 8. Does the till agree with the bank?

Every evening a flower shop compares the card payments of the day with the total that the bank
reports. Both come from the same payment company, in the same unit, and the bank's total is
always right. If this returns false, someone has to search for the difference by hand.

```ts
interface Payment {
	id: string;
	amount: number;
}

function agrees(payments: readonly Payment[], bankTotal: number): boolean {
	let sum = 0;
	for (const payment of payments) sum += payment.amount;
	return sum === bankTotal;
}
```
